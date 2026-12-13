import { RolePage } from "@/features/event-shell";
import { SubmissionPanelConnected } from "@/features/submissions";
import { loadSubmission } from "@/features/submissions/data";

export const metadata = { title: "Teslim" };

export default function Page(props: PageProps<"/panel/[eventSlug]/teslim">) {
  return (
    <RolePage params={props.params} searchParams={props.searchParams} area="teslim" title="Teslim"
      description="Oyun sürümünü yükle, tara ve final yap." roles={["participant"]} load={loadSubmission}>
      {(overview) => <SubmissionPanelConnected overview={overview} />}
    </RolePage>
  );
}
