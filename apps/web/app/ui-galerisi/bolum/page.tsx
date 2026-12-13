import { notFound } from "next/navigation";
import { AREA_CATALOG, PageHeader } from "@/features/event-shell";
import type { RoleKey } from "@/features/event-shell";
import { StateMessage } from "@/ui";
import { FIXTURE_CONTEXT } from "../fixtures";
import { PreviewShell } from "../PreviewShell";

/** YALNIZ önizleme: henüz tasarlanmamış alanlar için yer tutucu. ?alan=<segment>&rol=<rol> */
export default async function Page({ searchParams }: { searchParams: Promise<{ alan?: string; rol?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const sp = await searchParams;
  const role = (sp.rol && sp.rol in AREA_CATALOG ? sp.rol : "participant") as RoleKey;
  const area = AREA_CATALOG[role].find((a) => a.segment === sp.alan) ?? AREA_CATALOG[role][0];
  return (
    <PreviewShell context={{ ...FIXTURE_CONTEXT, activeRole: role, roles: [role] }} activeSegment={area.segment}>
      <PageHeader title={area.label} />
      <StateMessage kind="empty" title="Bu bölüm henüz hazır değil.">Bu alanın arayüzü sonraki bir aşamada tasarlanacak. Diğer sekmelere geçebilirsin.</StateMessage>
    </PreviewShell>
  );
}
