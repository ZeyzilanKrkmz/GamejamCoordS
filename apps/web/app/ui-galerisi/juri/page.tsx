import { notFound } from "next/navigation";
import { PageHeader } from "@/features/event-shell";
import { PreviewShell } from "../PreviewShell";
import { previewPanelLinks } from "../preview-links";
import { AssignmentList } from "@/features/judging";
import { OperationsCenter } from "@/features/operations";
import { FIXTURE_CONTEXT } from "../fixtures";
import { ScoringPreview } from "./Preview";

type SP = { gorunum?: string; durum?: string; taslak?: string; teslim?: string; onizleme?: string; ops?: string };

/** YALNIZ önizleme (sahte veri).
 *  ?gorunum=atamalar | ?gorunum=bos-atama
 *  ?gorunum=puan &durum=bos|taslak|teslim &taslak=basari|hata &teslim=basari|dogrulama|kilit|yetki|hata &onizleme=ayni|hata
 *  ?gorunum=ops &ops=normal|kismi-hata|kilit|bos */
export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const sp = await searchParams;
  const view = sp.gorunum ?? "puan";
  const isOps = view === "ops";
  const ctx = { ...FIXTURE_CONTEXT, activeRole: (isOps ? "organizer" : "jury") as "organizer" | "jury", allowedAreas: isOps ? ["genel", "basvurular", "teslimler", "juri", "operasyon"] : ["genel", "atamalarim", "puanlama", "kurallar"] };
  const seg = isOps ? "operasyon" : view === "puan" ? "puanlama" : "atamalarim";
  return (
    <PreviewShell context={ctx} activeSegment={seg}>
      <PageHeader title={isOps ? "Operasyon" : view === "puan" ? "Puanlama" : "Atamalarım"} description="Önizleme (sahte veri) · parametreler: sayfa yorumuna bak" />
      {view === "atamalar" && <AssignmentList eventSlug="demo" links={previewPanelLinks} items={[
        { id: "a1", gameTitle: "Tersine Dünya", teamName: "Piksel Avcıları", status: "submitted", updatedAt: "2026-12-16T11:30:00Z" },
        { id: "a2", gameTitle: "Çok Uzun Adlı Bir Oyun Başlığı Örneği Taşma Testi İçin", teamName: "Gece Ekibi", status: "draft", updatedAt: "2026-12-16T10:00:00Z" },
        { id: "a3", gameTitle: "Zıpla", status: "todo" },
      ]} />}
      {view === "bos-atama" && <AssignmentList eventSlug="demo" items={[]} />}
      {view === "puan" && <ScoringPreview durum={sp.durum ?? "bos"} taslak={sp.taslak ?? "basari"} teslim={sp.teslim ?? "basari"} onizleme={sp.onizleme ?? "hata"} />}
      {isOps && (sp.ops === "bos" ? <OperationsCenter data={{ stage: "jury", cards: [] }} /> : (
        <OperationsCenter data={{
          stage: "game_jam",
          primary: sp.ops === "kilit" ? { locked: true, reason: "Tema, açıklanma zamanına kadar kilitli. Bu aşamada temayı açamazsın.", unlocksAt: "2026-12-12T07:00:00Z" } : { label: "Başvuruları değerlendir", href: "#" },
          cards: [
            { id: "p", title: "Bekleyen başvuru kararı", urgency: "now", state: { status: "ready", value: "12", detail: "Karar süresi yaklaşıyor.", severity: "warn" }, href: "#", hrefLabel: "Başvurulara git" },
            { id: "m", title: "E-posta gönderimi", urgency: "now", state: sp.ops === "kismi-hata" ? { status: "error", correlationId: "c0ffee-1234" } : { status: "ready", value: "3 başarısız", severity: "danger" }, href: "#", hrefLabel: "Ayrıntı" },
            { id: "y", title: "Yoklama durumu", urgency: "soon", state: { status: "ready", value: "%80 · 8/10 oturum", severity: "ok" } },
            { id: "t", title: "Teslim tarama kuyruğu", urgency: "soon", state: sp.ops === "kismi-hata" ? { status: "loading" } : { status: "ready", value: "2 bekliyor", detail: "Kuyruk gecikmesi var.", severity: "warn" } },
            { id: "j", title: "Jüri ilerlemesi", urgency: "watch", state: { status: "ready", value: "0/5 jüri teslim etti" } },
            { id: "b", title: "Bütçe", urgency: "watch", state: sp.ops === "kismi-hata" ? { status: "error" } : { status: "ready", value: "%42 kullanıldı", severity: "ok" } },
          ],
        }} />
      ))}
    </PreviewShell>
  );
}
