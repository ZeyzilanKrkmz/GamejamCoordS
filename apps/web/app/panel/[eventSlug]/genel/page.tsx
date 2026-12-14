import { PageHeader, WorkspaceFrame } from "@/features/event-shell";
import { ParticipantOverview } from "@/features/participant-overview";
import { loadParticipantOverview } from "@/features/participant-overview/data";
import { StateMessage } from "@/ui";
import { demoArea } from "@/features/demo/areas";
import { DemoAreaView } from "@/features/demo/DemoAreaView";
import { isDemoMode } from "@/lib/demo-mode";

export const metadata = { title: "Genel Bakış" };

export default function Page(props: PageProps<"/panel/[eventSlug]/genel">) {
  return (
    <WorkspaceFrame params={props.params} searchParams={props.searchParams} area="genel">
      {async (context) => {
        if (context.activeRole !== "participant") {
          // Diğer rol varyantları UI-7 / UI-8 / UI-9'da; demo modunda örnek özet.
          const demo = isDemoMode() ? demoArea(context.activeRole, "genel") : null;
          if (!demo) return <PageHeader title="Genel Bakış" />;
          return (<><PageHeader title="Genel Bakış" description={demo.description} /><DemoAreaView page={demo} /></>);
        }
        const result = await loadParticipantOverview(context.event.slug);
        return (
          <>
            <PageHeader title="Genel Bakış" description="Etkinliğe ilişkin öncelikli işlemleriniz ve güncel akademik program özeti." />
            {result.status === "ready" ? (
              <ParticipantOverview eventSlug={context.event.slug} data={result.data} />
            ) : (
              <StateMessage kind="error" title="Bu sayfa şu anda yüklenemedi.">
                Diğer bölümleri kullanmaya devam edebilirsin. Tekrar dene.
              </StateMessage>
            )}
          </>
        );
      }}
    </WorkspaceFrame>
  );
}
