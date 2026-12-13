import type { ReactNode } from "react";
import { CriticalDate, Icon, StatusBadge } from "@/ui";
import { STAGE_LABEL } from "./labels";
import type { EventWorkspaceContext } from "./types";
import styles from "./EventIdentityRow.module.css";

/** actionSlot: role göre hızlı eylem (ör. AttendanceQuickAction, UI-6). Sayfa içi toolbar değildir. */
export function EventIdentityRow({ context, actionSlot }: { context: EventWorkspaceContext; actionSlot?: ReactNode }) {
  const { event, criticalDate } = context;
  return (
    <div className={styles.row}>
      <div className={styles.identity}>
        <span className={styles.glyph}><Icon name="gamepad" size={20} /></span>
        <p className={styles.name}>{event.name} <span className={styles.year}>{event.year}</span></p>
        <StatusBadge tone={event.stage === "archived" ? "archived" : "info"}>{STAGE_LABEL[event.stage]}</StatusBadge>
        {criticalDate && <CriticalDate label={criticalDate.label} at={criticalDate.at} />}
      </div>
      {actionSlot && <div className={styles.action}>{actionSlot}</div>}
    </div>
  );
}
