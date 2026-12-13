import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./GlobalTopBar.module.css";

/** Rol yetkilendirme kararı vermez; yalnız marka, lobi bağlantısı ve bağlam alanını yerleştirir. */
export function GlobalTopBar({ contextSlot, endSlot }: { contextSlot?: ReactNode; endSlot?: ReactNode }) {
  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <Link href="/lobi" className={styles.brand}>BAÜN Game Jam</Link>
        <nav aria-label="Genel navigasyon" className={styles.nav}>
          <Link href="/lobi" className={styles.link}>Etkinlikler</Link>
        </nav>
        {contextSlot && <div className={styles.context}>{contextSlot}</div>}
        {endSlot && <div className={styles.end}>{endSlot}</div>}
      </div>
    </header>
  );
}
