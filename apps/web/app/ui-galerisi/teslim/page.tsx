import { notFound } from "next/navigation";
import { PageHeader } from "@/features/event-shell";
import { PreviewShell } from "../PreviewShell";
import { TeamView } from "@/features/teams";
import { TrainingView } from "@/features/training";
import { FIXTURE_CONTEXT } from "../fixtures";
import { SubmissionPreview } from "./Preview";

type SP = { gorunum?: string; durum?: string; yukleme?: string; final?: string; onizleme?: string; tema?: string };

/** YALNIZ önizleme (sahte veri).
 *  ?gorunum=teslim &durum=varsayilan|bos|tarama|ret|hazirlaniyor|uzatma|final|yayin|kilit &yukleme=basari|ret|kilit|hata &final=basari|kilit|hata &onizleme=ayni|hata
 *  ?gorunum=egitim | ?gorunum=takim &tema=kilitli|acik|takimyok */
export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const sp = await searchParams;
  const view = sp.gorunum ?? "teslim";
  const ctx = { ...FIXTURE_CONTEXT, activeRole: "participant" as const, allowedAreas: ["genel", "gorev-gunlugu", "egitim", "yoklama", "takim", "teslim"] };
  const title = view === "egitim" ? "Eğitim" : view === "takim" ? "Takım" : "Teslim";
  return (
    <PreviewShell context={ctx} activeSegment={view === "teslim" ? "teslim" : view}>
      <PageHeader title={title} description="Önizleme (sahte veri) · parametreler: sayfa yorumuna bak" />
      {view === "teslim" && <SubmissionPreview durum={sp.durum ?? "varsayilan"} yukleme={sp.yukleme ?? "basari"} finalSonuc={sp.final ?? "basari"} onizleme={sp.onizleme ?? "hata"} />}
      {view === "egitim" && (
        <TrainingView data={{
          sessions: [
            { id: "s1", title: "Unity'ye giriş", startsAt: "2026-12-09T15:00:00Z", location: "Lab 2", status: "done", attendance: "present" },
            { id: "s2", title: "Oyun tasarımı temelleri", startsAt: "2026-12-10T15:00:00Z", location: "Lab 2", status: "live" },
            { id: "s3", title: "Ses ve müzik", startsAt: "2026-12-11T15:00:00Z", status: "upcoming" },
            { id: "s4", title: "Sanat işlem hattı", startsAt: "2026-12-12T15:00:00Z", status: "cancelled" },
          ],
          materials: [
            { id: "m1", title: "Unity başlangıç notları", kind: "pdf", state: "published", sizeBytes: 2 * 1048576 },
            { id: "m2", title: "Örnek proje", kind: "other", state: "scanning" },
            { id: "m3", title: "Kayıt", kind: "video", state: "unavailable" },
          ],
          qa: [
            { id: "q1", question: "Hangi Unity sürümü kullanılacak?", askedAt: "2026-12-09T10:00:00Z", answer: "Duyuruda belirtilen LTS sürümü." },
            { id: "q2", question: "Takım dışı varlık kullanılabilir mi?", askedAt: "2026-12-09T11:00:00Z" },
          ],
        }} />
      )}
      {view === "takim" && (
        <TeamView team={{
          name: "Piksel Avcıları", formation: sp.tema === "takimyok" ? "none" : "formed",
          formationNote: sp.tema === "takimyok" ? undefined : "Takımın kuruldu.",
          members: [{ id: "u1", name: "Elif Kaya", role: "Tasarım", isYou: true }, { id: "u2", name: "Mehmet Demir", role: "Kod" }, { id: "u3", name: "Ayşe Yıldız", role: "Ses" }],
          creative: sp.tema === "acik"
            ? { themeState: "revealed", themeText: "Her şey tersine döndü", constraints: ["Tek düğmeyle oynanmalı", "En fazla 3 renk"] }
            : { themeState: "locked", revealAt: "2026-12-12T07:00:00Z" },
        }} />
      )}
    </PreviewShell>
  );
}
