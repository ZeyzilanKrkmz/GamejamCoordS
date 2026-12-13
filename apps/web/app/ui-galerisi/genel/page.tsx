import { notFound } from "next/navigation";
import { PageHeader } from "@/features/event-shell";
import { PreviewShell } from "../PreviewShell";
import { previewPanelLinks } from "../preview-links";
import { ParticipantOverview } from "@/features/participant-overview";
import type { ParticipantOverviewData, Section } from "@/features/participant-overview";
import { Button } from "@/ui";
import { FIXTURE_CONTEXT } from "../fixtures";

/** YALNIZ geliştirme önizlemesi: sahte veri. ?durum=aktif | pasif | bos | kismi-hata | yukleniyor */
function build(durum: string): ParticipantOverviewData {
  const err: Section<never> = { status: "error", correlationId: "c0ffee-1234" };
  const ready: ParticipantOverviewData = {
    nextAction: { status: "ready", data: { title: "Öncelikli çalışma kaydı hazır", description: "Prototipin temel etkileşim döngüsünü tamamlayın ve çalışma günlüğüne kaydedin.", href: "/panel/game-jam-2026/gorev-gunlugu?rol=participant", label: "Çalışmayı başlat" } },
    attendance: { status: "ready", data: { activeSession: durum === "pasif" ? undefined : { name: "Unity Temelleri — Oturum 4" }, nextSession: { name: "Oyun Tasarımı — Oturum 5", at: "2026-12-10T07:00:00Z" }, attended: 8, total: 10, ratePercent: 80 } },
    program: { status: "ready", data: [
      { id: "p1", title: "Unity Temelleri", startsAt: "2026-12-08T07:00:00Z", endsAt: "2026-12-08T09:00:00Z", location: "Lab 2" },
      { id: "p2", title: "Takım çalışması", startsAt: "2026-12-08T11:00:00Z" },
    ] },
    tasks: { status: "ready", data: { done: 4, total: 9, activeDays: 3, nextTaskTitle: "Karakter hareketi" } },
    team: { status: "ready", data: { name: "Pixel Kaşifleri ve Çok Uzun Adlı Takım Örneği", memberCount: 4 } },
    submission: { status: "ready", data: { deadlineAt: "2026-12-14T15:30:00Z", extended: false, state: "scanning" } },
    activity: { status: "ready", data: [
      { id: "a1", at: "2026-12-08T08:10:00Z", text: "Devlog yayımlandı: İlk prototip" },
      { id: "a2", at: "2026-12-07T16:40:00Z", text: "Görev tamamlandı: Menü ekranı" },
    ] },
  };
  if (durum === "bos") return { ...ready, nextAction: { status: "empty" }, attendance: { status: "empty" }, program: { status: "empty" }, tasks: { status: "empty" }, team: { status: "empty" }, submission: { status: "empty" }, activity: { status: "empty" } };
  if (durum === "kismi-hata") return { ...ready, program: err, submission: err };
  if (durum === "yukleniyor") return { nextAction: { status: "loading" }, attendance: { status: "loading" }, program: { status: "loading" }, tasks: { status: "loading" }, team: { status: "loading" }, submission: { status: "loading" }, activity: { status: "loading" } };
  return ready;
}

export default async function Page({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { durum = "aktif" } = await searchParams;
  const active = durum === "aktif" || durum === "kismi-hata";
  return (
    <PreviewShell context={FIXTURE_CONTEXT} activeSegment="genel"
      quickActionSlot={active ? <Button variant="secondary">Katılım kaydı oluştur</Button> : <Button disabled>Katılım kaydı kapalı</Button>}>
      <PageHeader title="Genel Bakış" description="Etkinliğe ilişkin öncelikli işlemler, akademik program ve güncel proje durumu." />
      <ParticipantOverview eventSlug="game-jam-2026" data={build(durum)} links={previewPanelLinks} />
    </PreviewShell>
  );
}
