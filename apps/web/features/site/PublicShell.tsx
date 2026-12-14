import Link from "next/link";
import type { ReactNode } from "react";
import { DemoBanner } from "@/features/demo/DemoBanner";
import styles from "./PublicShell.module.css";

/** Public ve sistem sayfaları için sade kabuk. Etkinlik temasından BAĞIMSIZDIR (tema yalnız event workspace kökünde scope'lanır). */
export function PublicShell({ children, label = "BAÜN Game Jam", nav }: { children: ReactNode; label?: string; nav?: Array<{ href: string; text: string; current?: boolean }> }) {
  return (
    <div className={styles.shell}>
      <header className={styles.bar}>
        <Link href="/" className={styles.brand}>{label}</Link>
        {nav && (
          <nav aria-label="Ana gezinti">
            <ul className={styles.nav}>
              {nav.map((n) => <li key={n.href}><Link href={n.href} aria-current={n.current ? "page" : undefined}>{n.text}</Link></li>)}
            </ul>
          </nav>
        )}
      </header>
      <DemoBanner />
      <main id="icerik" className={styles.main} tabIndex={-1}>{children}</main>
    </div>
  );
}
