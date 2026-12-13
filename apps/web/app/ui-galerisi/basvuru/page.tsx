import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/features/event-shell";
import { PreviewShell } from "../PreviewShell";
import { CANDIDATE_STATUS } from "@/features/applications";
import { DataTable, StatusBadge } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import { FIXTURE_CONTEXT } from "../fixtures";
import { FormPreview, ReviewPreview, StatusPreview } from "./Preview";

type SP = { gorunum?: string; durum?: string; tarama?: string; gonderim?: string; onayla?: string; karar?: string; tablo?: string };

/** YALNIZ önizleme (sahte veri).
 *  ?gorunum=form  &tarama=temiz|bekle|ret|hata  &gonderim=basari|dogrulama|kilit|hata
 *  ?gorunum=durum &durum=gonderildi|tarama|tarama-ret|degerlendirme|asil|yedek|ret|taslak  &onayla=basari|sure|hata
 *  ?gorunum=aday  &karar=normal|dolu  &tablo=dolu|yukleniyor|bos|filtre|hata */
export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const sp = await searchParams;
  const view = sp.gorunum ?? "form";
  const role = view === "aday" ? "organizer" : "applicant";
  const ctx = { ...FIXTURE_CONTEXT, activeRole: role as "applicant" | "organizer", allowedAreas: ["genel", "basvurum", "durum", "duyurular", "basvurular"] };
  const rows = [
    { id: "a1", name: "Elif Kaya", status: "reviewing" as const, at: "2026-12-08T08:00:00Z", faculty: "Mühendislik Fakültesi" },
    { id: "a2", name: "Mehmet Demir Çok Uzun Adlı Aday Örneği", status: "primary" as const, at: "2026-12-07T10:00:00Z", faculty: "Güzel Sanatlar ve Tasarım Fakültesi" },
    { id: "a3", name: "Ayşe Yıldız", status: "waitlist" as const, at: "2026-12-06T10:00:00Z", faculty: "—" },
  ];
  return (
    <PreviewShell context={ctx} activeSegment={view === "aday" ? "basvurular" : view === "durum" ? "durum" : "basvurum"}>
      <PageHeader title={view === "aday" ? "Başvurular" : view === "durum" ? "Durum" : "Başvurum"} description="Önizleme (sahte veri) · parametreler: sayfa yorumuna bak" />
      {view === "form" && <Suspense fallback={null}><FormPreview tarama={sp.tarama ?? "temiz"} gonderim={sp.gonderim ?? "basari"} /></Suspense>}
      {view === "durum" && <StatusPreview durum={sp.durum ?? "asil"} onayla={sp.onayla ?? "basari"} />}
      {view === "aday" && (
        <div style={{ display: "grid", gap: 24 }}>
          <DataTable caption="Adaylar" total={rows.length} rows={rows} rowKey={(r) => r.id}
            state={({ yukleniyor: "loading", bos: "empty", filtre: "filtered-empty", hata: "error" } as const)[sp.tablo as "yukleniyor" | "bos" | "filtre" | "hata"] ?? "ready"}
            retryHref="#" clearFiltersHref="#" correlationId="c0ffee-1234"
            columns={[
              { key: "n", header: "Aday", rowHeader: true, render: (r) => r.name, sortHref: "#", sortDir: "ascending" },
              { key: "f", header: "Fakülte", render: (r) => r.faculty },
              { key: "d", header: "Gönderim", render: (r) => formatTrDateTime(r.at) },
              { key: "s", header: "Durum", render: (r) => <StatusBadge tone={CANDIDATE_STATUS[r.status].tone}>{CANDIDATE_STATUS[r.status].text}</StatusBadge> },
            ]} />
          <ReviewPreview karar={sp.karar ?? "normal"} />
        </div>
      )}
    </PreviewShell>
  );
}
