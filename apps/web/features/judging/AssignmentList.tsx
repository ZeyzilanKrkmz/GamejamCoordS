import Link from "next/link";
import { StateMessage, StatusBadge } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import { livePanelLinks } from "@/lib/panel-links";
import type { PanelLinks } from "@/lib/panel-links";
import { ASSIGNMENT_STATUS } from "./labels";
import type { Assignment } from "./types";
import styles from "./AssignmentList.module.css";

export function AssignmentList({ items, eventSlug, links = livePanelLinks(eventSlug) }: { items: Assignment[]; eventSlug: string; links?: PanelLinks }) {
  if (items.length === 0) return <StateMessage kind="empty" title="Henüz sana atanmış oyun yok." >Atamalar yapıldığında burada göreceksin.</StateMessage>;
  const done = items.filter((a) => a.status === "submitted").length;
  return (
    <div className={styles.page}>
      <p className={styles.sum}>{done}/{items.length} oyun puanlandı</p>
      <ul className={styles.list}>
        {items.map((a) => (
          <li key={a.id} className={styles.item}>
            <div>
              <p className={styles.title}>{a.gameTitle}</p>
              <p className={styles.muted}>{a.teamName ?? "—"}{a.updatedAt ? ` · ${formatTrDateTime(a.updatedAt)}` : ""}</p>
            </div>
            <div className={styles.right}>
              <StatusBadge tone={ASSIGNMENT_STATUS[a.status].tone}>{ASSIGNMENT_STATUS[a.status].text}</StatusBadge>
              <Link href={links("puanlama", { rol: "jury", oyun: a.id })} className={styles.link}
                aria-label={`${a.gameTitle}: ${a.status === "submitted" ? "puanı görüntüle" : "puanla"}`}>
                {a.status === "submitted" ? "Görüntüle" : "Puanla"}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
