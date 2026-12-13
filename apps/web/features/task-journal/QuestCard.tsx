import Link from "next/link";
import { CriticalDate, StatusBadge } from "@/ui";
import { STATUS_LABEL } from "./labels";
import type { Quest } from "./types";
import styles from "./QuestCard.module.css";

/**
 * Aktif görev: yeşil sol kenar + METİN etiketi (yalnız renge güvenilmez).
 * Kilitli görevde pasif düğme yerine kilit nedeni ve açılma koşulu gösterilir.
 * İlerleme yalnız gerçek alt adımlar varsa; hayali yüzde üretilmez.
 */
export function QuestCard({ quest }: { quest: Quest }) {
  const s = STATUS_LABEL[quest.status];
  const headingId = `quest-${quest.id}`;
  return (
    <article className={styles.card} data-status={quest.status} aria-labelledby={headingId}>
      <div className={styles.head}>
        <h3 id={headingId} className={styles.title}>{quest.title}</h3>
        <div className={styles.badges}>
          <StatusBadge>{quest.scope === "team" ? "Takım" : "Kişisel"}</StatusBadge>
          <StatusBadge tone={s.tone}>{s.text}</StatusBadge>
        </div>
      </div>
      {quest.goal && <p className={styles.goal}>{quest.goal}</p>}
      {quest.status === "locked" && quest.unlockHint && (
        <p className={styles.lock}><strong>Kilidin nedeni:</strong> {quest.unlockHint}</p>
      )}
      {quest.dueAt && quest.status !== "locked" && <CriticalDate label="Son tarih" at={quest.dueAt} />}
      {quest.steps && quest.steps.total > 0 && (
        <div className={styles.steps}>
          <progress value={quest.steps.done} max={quest.steps.total} aria-label="Alt adım ilerlemesi" />
          <span className={styles.stepsText}>{quest.steps.done}/{quest.steps.total} alt adım</span>
        </div>
      )}
      <div className={styles.actions}>
        {quest.action && quest.status !== "locked" && (
          <Link href={quest.action.href} className={styles.action}>{quest.action.label}</Link>
        )}
        {quest.evidenceHref && <Link href={quest.evidenceHref} className={styles.evidence}>Kanıtı gör</Link>}
      </div>
    </article>
  );
}
