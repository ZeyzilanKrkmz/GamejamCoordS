import { Suspense } from "react";
import { PageHeader, WorkspaceFrame } from "@/features/event-shell";
import { ApplicationFormConnected } from "@/features/applications/ApplicationFormConnected";
import { loadFormVersion } from "@/features/applications/data";
import { StateMessage } from "@/ui";

export const metadata = { title: "Başvurum" };

export default function Page(props: PageProps<"/panel/[eventSlug]/basvurum">) {
  return (
    <WorkspaceFrame params={props.params} searchParams={props.searchParams} area="basvurum">
      {async (context) => {
        if (context.activeRole !== "applicant") return <PageHeader title="Başvurum" />;
        const r = await loadFormVersion(context.event.slug);
        return (
          <>
            <PageHeader title="Başvurum" description="Başvuru formunu doldur, transkriptini yükle ve gönder." />
            {r.status === "ready" ? (
              <Suspense fallback={null}><ApplicationFormConnected form={r.data.form} editableUntil={r.data.editableUntil} /></Suspense>
            ) : (
              <StateMessage kind="error" title="Başvuru formu şu anda yüklenemedi.">Tekrar dene. Bilgilerin korunuyor.</StateMessage>
            )}
          </>
        );
      }}
    </WorkspaceFrame>
  );
}
