import { RolePage } from "@/features/event-shell";
import { TrainingView } from "@/features/training";
import { loadTraining } from "@/features/training/data";

export const metadata = { title: "Eğitim" };

export default function Page(props: PageProps<"/panel/[eventSlug]/egitim">) {
  return (
    <RolePage params={props.params} searchParams={props.searchParams} area="egitim" title="Eğitim"
      description="Program, materyaller ve sorular." roles={["participant", "applicant", "instructor", "organizer"]} load={loadTraining}>
      {(data) => <TrainingView data={data} />}
    </RolePage>
  );
}
