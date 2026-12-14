import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { ButtonLink, StateMessage } from "@/ui";
import { GlobalTopBar } from "./GlobalTopBar";
import { WorkspaceShell } from "./WorkspaceShell";
import { AttendanceQuickAction } from "@/features/attendance/AttendanceQuickAction";
import { joinAttendance } from "@/features/attendance/actions";
import { loadWorkspace } from "./data";
import type { EventWorkspaceContext } from "./types";
import styles from "./WorkspaceFrame.module.css";

interface WorkspaceFrameProps {
  params: Promise<{ eventSlug: string }>;
  searchParams: Promise<{ rol?: string | string[] }>;
  /** Alanın rota segmenti (ör. "genel"); rol yönlendirmesinde korunur. */
  area: string;
  /** Doğrulanmış bağlam gerektiren içerik için fonksiyon verilebilir (ör. role göre varyant). */
  children: ReactNode | ((context: EventWorkspaceContext) => ReactNode | Promise<ReactNode>);
}

/**
 * Her panel sayfası bunu kullanır; bağlam, layout'ta DEĞİL sayfada çözülür çünkü Next layout'ları
 * gezinti sırasında yeniden render olmaz ve yetki durumu bayatlayabilir. Yetki yine API'dedir.
 */
export async function WorkspaceFrame({ params, searchParams, area, children }: WorkspaceFrameProps) {
  const { eventSlug } = await params;
  const { rol } = await searchParams;
  const roleHint = Array.isArray(rol) ? rol[0] : rol;
  const result = await loadWorkspace(eventSlug, roleHint);

  if (result.status === "role-fallback") {
    redirect(`/panel/${encodeURIComponent(eventSlug)}/${area}?rol=${encodeURIComponent(result.role)}&bildirim=rol-gecersiz`);
  }

  if (result.status === "signed-out") redirect("/giris");

  if (result.status === "ok") {
    const content = typeof children === "function" ? await children(result.context) : children;
    const ctx = result.context;
    const quick = ctx.attendance ? (
      <AttendanceQuickAction role={ctx.activeRole} eventSlug={ctx.event.slug} state={ctx.attendance} onSubmit={joinAttendance.bind(null, ctx.event.slug)} />
    ) : undefined;
    return <WorkspaceShell context={ctx} quickActionSlot={quick}>{content}</WorkspaceShell>;
  }

  return (
    <div>
      <GlobalTopBar />
      <main id="icerik" tabIndex={-1} className={styles.state}>
        {result.status === "no-access" ? (
          <StateMessage kind="permission" title="Bu etkinliğe erişimin artık yok."
            action={<ButtonLink href="/lobi" variant="primary">Etkinlik listesine dön</ButtonLink>}>
            Güncel etkinlik ve rol atamalarınızı etkinlik listesinden inceleyebilirsiniz.
          </StateMessage>
        ) : (
          <StateMessage kind="error" title="Etkinlik bağlamı geçici olarak doğrulanamıyor."
            action={<ButtonLink href={`/panel/${encodeURIComponent(eventSlug)}/${area}`}>Bağlamı yeniden doğrula</ButtonLink>}>
            Rol ve erişim izinleriniz doğrulanamadığı için çalışma alanı güvenli biçimde açılmadı.
          </StateMessage>
        )}
      </main>
    </div>
  );
}
