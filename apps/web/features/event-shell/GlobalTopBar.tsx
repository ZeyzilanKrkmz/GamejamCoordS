import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/ui/Icon";
import styles from "./GlobalTopBar.module.css";

export interface TopBarLink { href: string; label: string; icon: IconName }

const APP_LINKS: TopBarLink[] = [{ href: "/lobi", label: "Etkinlikler", icon: "calendar" }];

interface Props {
  contextSlot?: ReactNode;
  endSlot?: ReactNode;
  brandHref?: string;
  links?: TopBarLink[];
}

/** Rol yetkilendirme kararı vermez; yalnız marka, gezinme bağlantıları ve bağlam alanını yerleştirir. */
export function GlobalTopBar({ contextSlot, endSlot, brandHref = "/lobi", links = APP_LINKS }: Props) {
  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <Link href={brandHref} className={styles.brand}><span className={styles.logo}><Icon name="gamepad" size={20} /></span>BAÜN Game Jam</Link>
        <nav aria-label="Genel navigasyon" className={styles.nav}>
          {links.map((l) => <Link key={l.href} href={l.href} className={styles.link}><Icon name={l.icon} /><span className={styles.label}>{l.label}</span></Link>)}
        </nav>
        {contextSlot && <div className={styles.context}>{contextSlot}</div>}
        {endSlot && <div className={styles.end}>{endSlot}</div>}
      </div>
    </header>
  );
}
