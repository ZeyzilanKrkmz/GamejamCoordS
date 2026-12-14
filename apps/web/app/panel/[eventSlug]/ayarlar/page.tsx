import { loadSelection } from "@/features/applications/data";
import { SelectionSettings } from "@/features/applications/SelectionSettings";
import { PageHeader, WorkspaceFrame } from "@/features/event-shell";
import { StateMessage } from "@/ui";

export const metadata = { title: "Etkinlik Ayarları" };

export default function Page(props: PageProps<"/panel/[eventSlug]/ayarlar">) {
  return (
    <WorkspaceFrame params={props.params} searchParams={props.searchParams} area="ayarlar">
      {async (context) => {
        // Yalnız organizatör; yetki ayrıca API'de doğrulanır.
        if (context.activeRole !== "organizer") return <PageHeader title="Etkinlik Ayarları" />;
        const r = await loadSelection(context.event.slug);
        return (
          <>
            <PageHeader title="Etkinlik Ayarları" description="Aday seçimi için kontenjan ve değerlendirme kriterleri." />
            {r.status === "ready" ? (
              <SelectionSettings eventSlug={context.event.slug} capacity={r.data.capacity} priorRejectionBonus={r.data.priorRejectionBonus}
                criteria={r.data.criteria} criteriaLocked={r.data.criteriaLocked} />
            ) : (
              <StateMessage kind="error" title="Ayarlar şu anda yüklenemedi.">Tekrar dene.</StateMessage>
            )}
          </>
        );
      }}
    </WorkspaceFrame>
  );
}
