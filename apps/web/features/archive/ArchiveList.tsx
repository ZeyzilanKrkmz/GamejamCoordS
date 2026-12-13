import Link from "next/link";
import { StateMessage, StatusBadge } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import type { ArchivedEvent } from "./types";
import styles from "./Archive.module.css";

/** Salt okunur. Dondurulmuş sürümler metinle gösterilir. */
export function ArchiveList({ events }: { events: ArchivedEvent[] }) {
  if (events.length === 0) return <StateMessage kind="empty" title="Henüz arşivlenmiş etkinlik yok." />;
  return (
    <ul className={styles.list}>
      {events.map((e) => (
        <li key={e.slug} className={styles.card}>
          <h2 className={styles.h2}>{e.name} <span className={styles.muted}>{e.year}</span></h2>
          <p><StatusBadge tone="archived">Arşiv</StatusBadge></p>
          <p className={styles.muted}>Dondurulmuş sürümler: tema {e.frozen.themeVersion} · kurallar {e.frozen.rulesVersion} · {formatTrDateTime(e.frozen.archivedAt)} tarihinde arşivlendi.</p>
          {e.themeName && <p>Tema: <strong>{e.themeName}</strong></p>}
          {e.results && e.results.length > 0 && (
            <ol className={styles.results} aria-label={`${e.name} sonuçları`}>
              {e.results.map((r) => (
                <li key={r.rank}>{r.rank}. {r.gameSlug ? <Link href={`/oyunlar/${r.gameSlug}`}>{r.gameTitle}</Link> : r.gameTitle} <span className={styles.muted}>· {r.teamName}</span></li>
              ))}
            </ol>
          )}
          {e.gameCount !== undefined && <p className={styles.muted}>{e.gameCount} oyun</p>}
        </li>
      ))}
    </ul>
  );
}
