import { RolePage } from "@/features/event-shell";
import { TeamView } from "@/features/teams";
import { loadTeam } from "@/features/teams/data";

export const metadata = { title: "Takım" };

export default function Page(props: PageProps<"/panel/[eventSlug]/takim">) {
  return (
    <RolePage params={props.params} searchParams={props.searchParams} area="takim" title="Takım"
      description="Takım arkadaşların, tema ve kısıtlar." roles={["participant"]} load={loadTeam}>
      {(team) => <TeamView team={team} />}
    </RolePage>
  );
}
