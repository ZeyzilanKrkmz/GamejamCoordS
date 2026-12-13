import { AttendanceQuickAction } from "@/features/attendance/AttendanceQuickAction";
import { joinAttendance } from "@/features/attendance/actions";
import { loadInstructorSession, loadParticipantAttendance } from "@/features/attendance/data";
import { InstructorSessionPanel } from "@/features/attendance/InstructorSessionPanel";
import { ParticipantAttendanceView } from "@/features/attendance/ParticipantAttendanceView";
import { PageHeader, WorkspaceFrame } from "@/features/event-shell";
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
                  joinSlot={context.attendance && <AttendanceQuickAction role={role} eventSlug={slug} state={context.attendance} onSubmit={joinAttendance} emphasis="secondary" />} />
              ) : unavailable}
            </>
          );
        }
        if (role === "instructor" || role === "assistant_instructor" || role === "organizer" || role === "system_admin") {
          const r = await loadInstructorSession(slug);
          const readOnly = role === "organizer" || role === "system_admin";
          return (
            <>
              <PageHeader title="Yoklama" description={readOnly ? "Aktif oturumu izle." : "Oturum aç, kodu göster ve katılımı izle."} />
              {/* Manuel değişiklik/oturum kapatma işlevleri yazma API'si (B-11) bağlanınca eklenir. */}
              {r.status === "ready" ? <InstructorSessionPanel data={r.data} readOnly={readOnly} /> : unavailable}
            </>
          );
        }
        return <PageHeader title="Yoklama" />;
      }}
    </WorkspaceFrame>
  );
}
