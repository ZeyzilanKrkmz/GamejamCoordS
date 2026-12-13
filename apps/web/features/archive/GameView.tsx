import { StateMessage } from "@/ui";
import type { GamePageData } from "./types";
import styles from "./Archive.module.css";

/**
 * Oyun ayrı origin'de çalışır: sandbox (çerez/depolama yok: allow-same-origin VERİLMEZ), izinler kapalı,
 * lazy yükleme, başlıklı iframe. Tam ekran/ses izni ürün kararına bağlı (açık bilinmeyen) → verilmez.
 */
export function GameView({ game }: { game: GamePageData }) {
  return (
    <article className={styles.card} aria-labelledby="g-h">
      <h1 id="g-h" className={styles.h1}>{game.title}</h1>
      <p className={styles.muted}>{game.teamName} · {game.eventName}</p>
      {game.description && <p>{game.description}</p>}
      {game.embedUrl ? (
        <iframe title={`${game.title} oyunu`} src={game.embedUrl} className={styles.frame} loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-pointer-lock" />
      ) : (
        <StateMessage kind="empty" title="Bu oyun şu anda oynatılamıyor." />
      )}
    </article>
  );
}
