import { RolePage } from "@/features/event-shell";
import { OperationsCenter } from "@/features/operations";
import { loadOperations } from "@/features/operations/data";

export const metadata = { title: "Operasyon" };

export default function Page(props: PageProps<"/panel/[eventSlug]/operasyon">) {
  return (
    <RolePage params={props.params} searchParams={props.searchParams} area="operasyon" title="Operasyon"
      description="Etkinliğin sağlığı, bekleyen kararlar ve uyarılar." roles={["organizer"]} load={loadOperations}>
      {(data) => <OperationsCenter data={data} />}
    </RolePage>
  );
}
