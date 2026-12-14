import { PageHeader, WorkspaceFrame } from "@/features/event-shell";
import { ApplicantStatusView } from "@/features/applications/ApplicantStatusView";
import { confirmAdmission } from "@/features/applications/actions";
import { loadApplicantStatus } from "@/features/applications/data";
import { StateMessage } from "@/ui";
import { hasApi } from "@/lib/demo-mode";

export const metadata = { title: "Durum" };

export default function Page(props: PageProps<"/panel/[eventSlug]/durum">) {
  return (
    <WorkspaceFrame params={props.params} searchParams={props.searchParams} area="durum">
      {async (context) => {
        if (context.activeRole !== "applicant") return <PageHeader title="Durum" />;
        const r = await loadApplicantStatus(context.event.slug);
        return (
          <>
            <PageHeader title="Durum" description="Başvurunun şu anki durumu ve kararı." />
            {r.status === "ready" ? (
              <ApplicantStatusView status={r.data} onConfirm={hasApi() ? undefined : confirmAdmission} />
            ) : (
              <StateMessage kind="error" title="Başvuru durumun şu anda yüklenemedi.">Tekrar dene.</StateMessage>
            )}
          </>
        );
      }}
    </WorkspaceFrame>
  );
}
