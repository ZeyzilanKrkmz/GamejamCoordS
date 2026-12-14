import { AttendanceQuickAction } from "@/features/attendance/AttendanceQuickAction";
import { joinAttendance } from "@/features/attendance/actions";
import { loadInstructorPage, loadParticipantAttendance } from "@/features/attendance/data";
import { InstructorAttendance } from "@/features/attendance/InstructorAttendance";
import { ParticipantAttendanceView } from "@/features/attendance/ParticipantAttendanceView";
import { PageHeader, WorkspaceFrame } from "@/features/event-shell";
import { hasApi } from "@/lib/demo-mode";
import { StateMessage } from "@/ui";

export const metadata = { title: "Yoklama" };

const unavailable = (
  <StateMessage kind="error" title="Yoklama bilgisi şu anda yüklenemedi.">
    Diğer bölümleri kullanmaya devam edebilirsin. Tekrar dene.
  </StateMessage>
);

export default function Page(props: PageProps<"/panel/[eventSlug]/yoklama">) {
  return (
    <WorkspaceFrame params={props.params} searchParams={props.searchParams} area="yoklama">
      {async (context) => {
        const slug = context.event.slug;
        const role = context.activeRole;

        if (role === "participant") {
          const r = await loadParticipantAttendance(slug);
          return (
            <>
              <PageHeader title="Yoklama" description="Aktif oturuma katıl ve devam geçmişini gör." />
              {r.status === "ready" ? (
                <ParticipantAttendanceView data={r.data}
                  joinSlot={context.attendance && <AttendanceQuickAction role={role} eventSlug={slug} state={context.attendance} onSubmit={joinAttendance.bind(null, slug)} emphasis="secondary" />} />
              ) : unavailable}
            </>
          );
        }
        if (role === "instructor" || role === "assistant_instructor" || role === "organizer" || role === "system_admin") {
          const readOnly = role === "organizer" || role === "system_admin";
          const { oturum } = (await props.searchParams) as { oturum?: string | string[] };
          const r = await loadInstructorPage(slug, Array.isArray(oturum) ? oturum[0] : oturum, readOnly);
          return (
            <>
              <PageHeader title="Yoklama" description={readOnly ? "Aktif oturumu izle." : "Oturum aç, kodu göster ve katılımı izle."} />
              {r.status === "ready" ? <InstructorAttendance eventSlug={slug} role={role} data={r.data} readOnly={readOnly} live={hasApi()} /> : unavailable}
            </>
          );
        }
        return <PageHeader title="Yoklama" />;
      }}
    </WorkspaceFrame>
  );
}
