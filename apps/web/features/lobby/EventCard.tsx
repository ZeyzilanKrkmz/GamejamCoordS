import Link from "next/link";
import { CriticalDate, StatusBadge } from "@/ui";
import { ROLE_LABEL, STAGE_LABEL } from "@/features/event-shell/labels";
import type { LobbyEvent } from "@/features/event-shell/types";
import { formatTrDateTime } from "@/lib/format-date";
import { RoleChooser } from "./RoleChooser";
import { panelHref } from "./panel-href";
import styles from "./EventCard.module.css";

/** Bilgi sırası (01 §4): kapak → ad+yıl → aşama → roller → kritik tarih → bekleyen iş → birincil eylem. */
export function EventCard({ event, preview = false }: { event: LobbyEvent; preview?: boolean }) {
  const archived = event.stage === "archived";
  const singleRole = event.roles.length === 1 ? event.roles[0] : null;
  const headingId = `event-${event.id}`;
  return (
    <article className={styles.card} aria-labelledby={headingId}>
      <div className={styles.cover} aria-hidden="true" />
      <div className={styles.body}>
        {event.lastVisited && <StatusBadge tone="info">Son ziyaret ettiğin etkinlik</StatusBadge>}
        <h3 id={headingId} className={styles.title}>{event.name} <span className={styles.year}>{event.year}</span></h3>
        <div className={styles.badges}>
          <StatusBadge tone={archived ? "archived" : "info"}>{STAGE_LABEL[event.stage]}</StatusBadge>
          {event.roles.map((r) => <StatusBadge key={r}>{ROLE_LABEL[r]}</StatusBadge>)}
        </div>
        {event.nextCriticalDate && <CriticalDate label={event.nextCriticalDate.label} at={event.nextCriticalDate.at} />}
        {event.accessExpiresAt && (
          <p className={styles.warn}>Erişimin {formatTrDateTime(event.accessExpiresAt)} tarihinde sona erecek.</p>
        )}
        {event.pendingCount > 0 && <p className={styles.pending}>{event.pendingCount} bekleyen işlem</p>}
        <div className={styles.action}>
          {singleRole ? (
            <Link
              className={styles.primaryLink}
              href={panelHref(event.slug, singleRole, preview)}
            >
              Çalışma alanını aç<span className={styles.srOnly}>: {event.name}</span>
            </Link>
          ) : (
            <RoleChooser slug={event.slug} eventName={event.name} roles={event.roles} preview={preview} />
          )}
        </div>
      </div>
    </article>
  );
}
