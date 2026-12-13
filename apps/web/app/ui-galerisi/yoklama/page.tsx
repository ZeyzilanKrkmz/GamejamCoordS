import { notFound } from "next/navigation";
import { PageHeader } from "@/features/event-shell";
import { PreviewShell } from "../PreviewShell";
import { ParticipantAttendanceView } from "@/features/attendance/ParticipantAttendanceView";
import { FIXTURE_CONTEXT } from "../fixtures";
import { InstructorPreview, QuickPreview } from "./Preview";

/** YALNIZ önizleme (sahte veri). ?gorunum=katilimci|egitmen|organizator  &durum=active|closed|joined  &sonuc=basari|duplicate|expired|wrong|invalid|hata|yavas */
export default async function Page({ searchParams }: { searchParams: Promise<{ gorunum?: string; durum?: string; sonuc?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const sp = await searchParams;
  const gorunum = sp.gorunum ?? "katilimci";
  const durum = (["active", "closed", "joined"].includes(sp.durum ?? "") ? sp.durum : "active") as "active" | "closed" | "joined";
  const sonuc = sp.sonuc ?? "basari";
  const role = gorunum === "egitmen" ? "instructor" : gorunum === "organizator" ? "organizer" : "participant";
  const ctx = { ...FIXTURE_CONTEXT, activeRole: role as "participant" | "instructor" | "organizer" };

  return (
    <PreviewShell context={ctx} activeSegment="yoklama" quickActionSlot={role === "participant" ? <QuickPreview sonuc={sonuc} durum={durum} /> : undefined}>
      <PageHeader title="Yoklama" description="Önizleme (sahte veri) · ?gorunum=katilimci|egitmen|organizator · &durum=active|closed|joined · &sonuc=basari|duplicate|expired|wrong|invalid|hata|yavas" />
      {role === "participant" ? (
        <ParticipantAttendanceView
          data={{ attended: 8, total: 10, ratePercent: 80, sessions: [
            { id: "s1", name: "Unity Temelleri — Oturum 3", at: "2026-12-07T07:00:00Z", status: "present" },
            { id: "s2", name: "Oyun Tasarımı — Oturum 2", at: "2026-12-06T07:00:00Z", status: "excused" },
            { id: "s3", name: "Pixel Art Atölyesi ve Çok Uzun Oturum Adı Örneği", at: "2026-12-05T07:00:00Z", status: "absent" },
            { id: "s4", name: "Oyun Tasarımı — Oturum 5", at: "2026-12-10T07:00:00Z", status: "upcoming" },
          ] }}
          joinSlot={<QuickPreview sonuc={sonuc} durum={durum} />} />
      ) : (
        <InstructorPreview readOnly={role === "organizer"} />
      )}
    </PreviewShell>
  );
}
