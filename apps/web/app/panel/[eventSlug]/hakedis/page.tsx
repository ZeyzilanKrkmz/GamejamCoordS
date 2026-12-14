import { RolePage } from "@/features/event-shell/RolePage";
import { loadMyPayroll } from "@/features/payroll/data";
import { PayrollView } from "@/features/payroll/PayrollView";

export const metadata = { title: "Hakediş" };

export default function Page(props: PageProps<"/panel/[eventSlug]/hakedis">) {
  return (
    <RolePage params={props.params} searchParams={props.searchParams} area="hakedis" title="Hakediş"
      description="Onaylanan sürelerin, tarifen ve ödemelerin." roles={["instructor", "assistant_instructor"]} load={loadMyPayroll}>
      {(data) => <PayrollView data={data} />}
    </RolePage>
  );
}
