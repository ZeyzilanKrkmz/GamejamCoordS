import { AssignmentList } from "@/features/judging";
import { loadAssignments } from "@/features/judging/data";
import { RolePage } from "@/features/event-shell";

export const metadata = { title: "Atamalarım" };

export default function Page(props: PageProps<"/panel/[eventSlug]/atamalarim">) {
  return (
    <RolePage params={props.params} searchParams={props.searchParams} area="atamalarim" title="Atamalarım"
      description="Sana atanan oyunlar ve puanlama durumun." roles={["jury"]} load={loadAssignments}>
      {(items, ctx) => <AssignmentList items={items} eventSlug={ctx.event.slug} />}
    </RolePage>
  );
}
