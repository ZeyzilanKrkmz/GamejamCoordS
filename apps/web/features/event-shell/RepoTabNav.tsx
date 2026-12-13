"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { cx } from "@/ui/cx";
import { Icon } from "@/ui/Icon";
import type { TabDef } from "./nav-catalog";
import { navIcon } from "./nav-icons";
import styles from "./RepoTabNav.module.css";

/**
 * Gerçek rota sekmeleri (link). Faux tab ile sayfa state'i saklanmaz.
 * Aktif sekme: dolu kapsül + aria-current. Mobilde yatay kayar, aktif sekme görünür alana getirilir.
 * `activeSegment` verilirse (önizleme/test) rotadan okunmaz.
 */
export function RepoTabNav({ tabs, activeSegment }: { tabs: TabDef[]; activeSegment?: string }) {
  const pathname = usePathname();
  /* /panel/[eventSlug]/[alan] → alan. Bileşen layout'ta değil sayfada render edilir; bu yüzden pathname. */
  const fromRoute = pathname.split("/")[3] ?? null;
  const active = activeSegment ?? fromRoute;
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [active]);

  return (
    <nav aria-label="Etkinlik bölümleri" className={styles.nav}>
      <ul className={styles.list}>
        {tabs.map((t) => {
          const isActive = t.segment === active;
          return (
            <li key={t.segment}>
              <Link
                ref={isActive ? activeRef : undefined}
                href={t.href}
                aria-current={isActive ? "page" : undefined}
                className={cx(styles.tab, isActive && styles.active)}
              >
                <Icon name={navIcon(t.segment)} size={16} />
                {t.label}
                {t.count !== undefined && t.count > 0 && (
                  <>
                    <span className={styles.count} aria-hidden="true">{t.count > 99 ? "99+" : t.count}</span>
                    <span className={styles.srOnly}> ({t.count})</span>
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
