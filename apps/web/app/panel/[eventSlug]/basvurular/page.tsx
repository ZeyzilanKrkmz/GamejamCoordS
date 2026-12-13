import { PageHeader, WorkspaceFrame } from "@/features/event-shell";
import { CANDIDATE_STATUS, CandidateReview } from "@/features/applications";
import { decideCandidate, openTranscriptUrl, saveScores } from "@/features/applications/actions";
import { loadCandidates } from "@/features/applications/data";
import { DataTable, StateMessage, StatusBadge } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import Link from "next/link";

export const metadata = { title: "Başvurular" };

export default function Page(props: PageProps<"/panel/[eventSlug]/basvurular">) {
  return (
    <WorkspaceFrame params={props.params} searchParams={props.searchParams} area="basvurular">
      {async (context) => {
        const slug = context.event.slug;
        if (context.activeRole === "system_admin") {
          // Görev ayrılığı: sistem yöneticisi aday puanlama/değerlendirmeye otomatik yetkili değildir (sunucu da reddeder).
          return (
            <>
              <PageHeader title="Başvurular" />
              <StateMessage kind="permission" title="Bu rolle aday değerlendirmesi yapılamaz.">
                Sistem yöneticisi aday puanlama işlemlerine otomatik yetkili değildir.
              </StateMessage>
            </>
          );
        }
        if (context.activeRole !== "organizer") return <PageHeader title="Başvurular" />;

        const sp = await props.searchParams;
        const selected = (Array.isArray(sp.aday) ? sp.aday[0] : sp.aday) ?? null;
        const r = await loadCandidates(slug);
        if (r.status !== "ready") {
          return (
            <>
              <PageHeader title="Başvurular" />
              <StateMessage kind="error" title="Başvurular şu anda yüklenemedi.">Diğer alanları kullanmaya devam edebilirsin. Tekrar dene.</StateMessage>
            </>
          );
        }
        const cand = r.data.candidates.find((c) => c.id === selected);
        return (
          <>
            <PageHeader title="Başvurular" description="Adayları bağımsız puanla, sırala ve karar ver." />
            <DataTable caption="Adaylar" total={r.data.candidates.length} rows={r.data.candidates} rowKey={(c) => c.id}
              columns={[
                { key: "name", header: "Aday", rowHeader: true, render: (c) => <Link href={`/panel/${slug}/basvurular?rol=organizer&aday=${c.id}`}>{c.name}</Link> },
                { key: "faculty", header: "Fakülte", render: (c) => c.faculty ?? "—" },
                { key: "at", header: "Gönderim", render: (c) => formatTrDateTime(c.submittedAt) },
                { key: "status", header: "Durum", render: (c) => <StatusBadge tone={CANDIDATE_STATUS[c.status].tone}>{CANDIDATE_STATUS[c.status].text}</StatusBadge> },
              ]} />
            {cand && (
              <div style={{ marginTop: 24 }}>
                <CandidateReview candidate={cand} criteria={r.data.criteria}
                  onOpenTranscript={() => openTranscriptUrl(cand.id)}
                  onSaveScores={(s, n) => saveScores(cand.id, s, n)}
                  onDecide={(a, reason) => decideCandidate(cand.id, a, reason)} />
              </div>
            )}
          </>
        );
      }}
    </WorkspaceFrame>
  );
}
