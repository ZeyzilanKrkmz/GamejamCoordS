import { Suspense } from "react";
import { PageHeader, WorkspaceFrame } from "@/features/event-shell";
import { ApplicationFormConnected } from "@/features/applications/ApplicationFormConnected";
import { loadApplicationPage } from "@/features/applications/data";
import { StateMessage } from "@/ui";

export const metadata = { title: "Başvurum" };

export default function Page(props: PageProps<"/panel/[eventSlug]/basvurum">) {
  return (
    <WorkspaceFrame params={props.params} searchParams={props.searchParams} area="basvurum">
      {async (context) => {
        if (context.activeRole !== "applicant") return <PageHeader title="Başvurum" />;
        const r = await loadApplicationPage(context.event.slug);
        return (
          <>
            <PageHeader title="Başvurum" description="Başvuru formunu doldur, transkriptini yükle ve gönder." />
            {r.status === "ready" ? (
              <Suspense fallback={null}><ApplicationFormConnected eventSlug={context.event.slug} {...r.data} /></Suspense>
            ) : r.status === "closed" ? (
              <StateMessage kind="empty" title="Başvuru dönemi şu anda açık değil.">Durum sekmesinden başvurunu takip edebilirsin.</StateMessage>
            ) : r.status === "locked" ? (
              <StateMessage kind="empty" title="Başvurun değerlendirildi.">Artık değiştirilemez. Sonucu Durum sekmesinden görebilirsin.</StateMessage>
            ) : (
              <StateMessage kind="error" title="Başvuru formu şu anda yüklenemedi.">Tekrar dene. Bilgilerin korunuyor.</StateMessage>
            )}
          </>
        );
      }}
    </WorkspaceFrame>
  );
}
