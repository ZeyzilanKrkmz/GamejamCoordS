import { PageHeader, WorkspaceFrame } from "@/features/event-shell";
import { AssignmentList, ScoringFormConnected } from "@/features/judging";
import { isDemoMode } from "@/lib/demo-mode";
import { loadAssignments, loadScoreSheet } from "@/features/judging/data";
import { StateMessage } from "@/ui";

export const metadata = { title: "Puanlama" };

export default function Page(props: PageProps<"/panel/[eventSlug]/puanlama">) {
  return (
    <WorkspaceFrame params={props.params} searchParams={props.searchParams} area="puanlama">
      {async (context) => {
        // Sistem yöneticisi ve diğer roller: jüri puanlama CTA'sı/içeriği render edilmez (sunucu da reddeder).
        if (context.activeRole !== "jury") return <PageHeader title="Puanlama" />;
        const sp = await props.searchParams;
        const id = (Array.isArray(sp.oyun) ? sp.oyun[0] : sp.oyun) ?? null;
        if (!id) {
          // Demo modunda sekme boş kalmasın: atamalar burada da listelenir.
          const list = isDemoMode() ? await loadAssignments(context.event.slug) : null;
          return (
            <>
              <PageHeader title="Puanlama" />
              <StateMessage kind="empty" title="Puanlanacak oyunu Atamalarım sekmesinden seç." />
              {list?.status === "ready" && <AssignmentList items={list.data} eventSlug={context.event.slug} />}
            </>
          );
        }
        const r = await loadScoreSheet(context.event.slug, id);
        return (
          <>
            <PageHeader title="Puanlama" description="Kriterlere göre puan ver; taslak kaydet, hazır olunca teslim et." />
            {r.status === "ready" ? <ScoringFormConnected sheet={r.data} /> : (
              <StateMessage kind="error" title="Bu sayfa şu anda yüklenemedi.">Diğer bölümleri kullanmaya devam edebilirsin. Tekrar dene.</StateMessage>
            )}
          </>
        );
      }}
    </WorkspaceFrame>
  );
}
