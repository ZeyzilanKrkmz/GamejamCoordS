import { notFound } from "next/navigation";
import { AREA_CATALOG, PageHeader, WorkspaceFrame } from "@/features/event-shell";
import { StateMessage } from "@/ui";
import { demoArea } from "@/features/demo/areas";
import { DemoAreaView } from "@/features/demo/DemoAreaView";
import { isDemoMode } from "@/lib/demo-mode";

/**
 * Rota katalogunda tanımlı ama arayüzü henüz yazılmamış alanlar. Bilinmeyen segment 404 olur; tanımlı olanlar
 * kabuk (sekmeler) içinde "henüz hazır değil" gösterir. Yetki yine sunucuda (WorkspaceFrame + API).
 */
const KNOWN = new Set(Object.values(AREA_CATALOG).flat().map((a) => a.segment));

export default async function Page(props: PageProps<"/panel/[eventSlug]/[alan]">) {
  const { alan } = await props.params;
  if (!KNOWN.has(alan)) notFound();
  return (
    <WorkspaceFrame params={props.params} searchParams={props.searchParams} area={alan}>
      {(context) => {
        const def = AREA_CATALOG[context.activeRole].find((a) => a.segment === alan);
        // Bu rolde olmayan alan: Genel'e yönlendirme kararı sunucuda (targetAreaFor); burada yalnız nötr durum.
        if (!def) return <StateMessage kind="permission" title="Bu alan bu rolde kullanılamıyor.">Rolünün sekmelerinden birine geçebilirsin.</StateMessage>;
        const demo = isDemoMode() ? demoArea(context.activeRole, alan) : null;
        if (demo) return (<><PageHeader title={def.label} description={demo.description} /><DemoAreaView page={demo} /></>);
        return (
          <>
            <PageHeader title={def.label} />
            <StateMessage kind="empty" title="Bu bölüm henüz hazır değil.">Bu alanın arayüzü sonraki bir aşamada eklenecek. Diğer sekmelere geçebilirsin.</StateMessage>
          </>
        );
      }}
    </WorkspaceFrame>
  );
}
