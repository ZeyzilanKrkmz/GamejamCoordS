import { notFound } from "next/navigation";
import { CompanionMood } from "@/features/companion";
import { PageHeader } from "@/features/event-shell";
import { PreviewShell } from "../PreviewShell";
import { previewPanelLinks } from "../preview-links";
import { TaskJournalView } from "@/features/task-journal";
import type { ActivityDay, ActivityGridState, JournalScope, JournalView, TaskJournalData } from "@/features/task-journal";
import { FIXTURE_CONTEXT } from "../fixtures";
import { PreviewTools } from "./PreviewTools";

/** YALNIZ geliştirme önizlemesi: sahte veri. ?gorunum=bugun|gunluk|katki &kapsam=ben|takim &durum=dolu|bos|hata|yukleniyor|onbellek|aralik-yok|bos-aralik */
function days(): ActivityDay[] {
  const out: ActivityDay[] = [];
  const start = Date.UTC(2026, 10, 16); // 16 Kasım 2026
  const today = Date.UTC(2026, 11, 8);
  for (let t = start, i = 0; t <= Date.UTC(2027, 0, 10); t += 86400000, i++) {
    const d = new Date(t);
    const date = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    const future = t > today;
    const n = future ? 0 : (i * 7 + 3) % 5;
    out.push({ date, level: n as ActivityDay["level"], tasks: n > 0 ? Math.min(n, 2) : 0, devlogs: n > 1 ? 1 : 0, attendance: n > 2 ? 1 : 0, milestones: n === 4 ? 1 : 0, isFuture: future });
  }
  return out;
}

function activity(durum: string): ActivityGridState {
  const all = days();
  const totals = { activeDays: all.filter((d) => d.level > 0).length, tasks: 18, devlogs: 9, attendance: 8 };
  if (durum === "yukleniyor") return { status: "loading" };
  if (durum === "hata") return { status: "error", correlationId: "c0ffee-1234" };
  if (durum === "aralik-yok") return { status: "no-range" };
  if (durum === "bos-aralik") return { status: "empty-range" };
  if (durum === "onbellek") return { status: "partial-cache", updatedAt: "2026-12-08T06:30:00Z", range: { days: all, totals } };
  return { status: "ready", range: { days: all, totals } };
}

function build(durum: string): TaskJournalData {
  const empty = durum === "bos";
  return {
    summary: empty ? { status: "ready", data: { eventDay: 3, eventDays: 14, tasksDone: 0, tasksTotal: 0, activeDays: 0 } }
      : { status: "ready", data: { eventDay: 3, eventDays: 14, tasksDone: 4, tasksTotal: 9, activeDays: 3, nextMilestone: "Prototip teslimi" } },
    today: empty ? { status: "empty" } : { status: "ready", data: [
      { id: "q1", title: "Karakter hareketi", goal: "Oyuncu karakteri sağa-sola hareket etsin.", scope: "personal", status: "ready", dueAt: "2026-12-09T20:59:00Z", action: { label: "Göreve başla", href: "#" } },
      { id: "q2", title: "Menü ekranı ve çok uzun görev adı örneği", goal: "Ana menü, ayarlar ve çıkış.", scope: "team", status: "in_progress", steps: { done: 2, total: 5 }, dueAt: "2026-12-10T20:59:00Z", action: { label: "Devam et", href: "#" } },
      { id: "q3", title: "Ses efektleri", scope: "team", status: "in_review", evidenceHref: "#" },
      { id: "q4", title: "Final cilası", scope: "team", status: "locked", unlockHint: "Prototip görevleri tamamlanınca açılır." },
      { id: "q5", title: "Proje kurulumu", scope: "personal", status: "done" },
      { id: "q6", title: "Eski görev", scope: "personal", status: "expired" },
    ] },
    journal: empty ? { status: "empty" } : { status: "ready", data: [
      { id: "j1", at: "2026-12-08T08:10:00Z", kind: "devlog", title: "İlk prototip", actor: "Sen", taskTitle: "Karakter hareketi", visibility: "team" },
      { id: "j2", at: "2026-12-07T16:40:00Z", kind: "task_done", title: "Menü ekranı", actor: "Elif", visibility: "team", evidenceHref: "#" },
      { id: "j3", at: "2026-12-07T07:05:00Z", kind: "attendance", title: "Unity Temelleri — Oturum 3", actor: "Sen", visibility: "me" },
      { id: "j4", at: "2026-12-06T13:00:00Z", kind: "milestone", title: "İlk oynanabilir sürüm", actor: "Takım", visibility: "team" },
    ] },
    activity: activity(durum),
  };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ gorunum?: string; kapsam?: string; durum?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const sp = await searchParams;
  const view = (["bugun", "gunluk", "katki"].includes(sp.gorunum ?? "") ? sp.gorunum : "bugun") as JournalView;
  const scope = (sp.kapsam === "takim" ? "takim" : "ben") as JournalScope;
  const durum = sp.durum ?? "dolu";
  return (
    <PreviewShell context={FIXTURE_CONTEXT} activeSegment="gorev-gunlugu">
      {durum === "bos" && <CompanionMood mood="sleep" />}
      <PageHeader title="Görev Günlüğü" description="Önizleme (sahte veri) · ?gorunum= &kapsam= &durum=dolu|bos|hata|yukleniyor|onbellek|aralik-yok|bos-aralik" />
      <div style={{ marginBottom: 16 }}><PreviewTools /></div>
      <TaskJournalView eventSlug="game-jam-2026" data={build(durum)} view={view} scope={scope} links={previewPanelLinks} />
    </PreviewShell>
  );
}
