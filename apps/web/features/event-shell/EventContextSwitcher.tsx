"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { Button, Dialog, StatusBadge } from "@/ui";
import { useMediaQuery } from "@/lib/use-media-query";
import { ROLE_LABEL, STAGE_LABEL } from "./labels";
import { areaHref, targetAreaFor } from "./nav-catalog";
import { panelHref } from "@/features/lobby/panel-href";
import { useUnsavedGuard } from "./unsaved";
import type { EventWorkspaceContext, RoleKey } from "./types";
import styles from "./EventContextSwitcher.module.css";

/**
 * "{Etkinlik} / {Rol}" tetikleyicisi. Masaüstü: iki sütunlu diyalog; mobil: alt çekmece.
 * Rol/etkinlik ATAMAZ ve erişim VERMEZ; yalnız gezinir. Hedefte sunucu rolü ve alanı yeniden doğrular.
 */
export function EventContextSwitcher({ context }: { context: EventWorkspaceContext }) {
  const router = useRouter();
  const pathname = usePathname();
  const unsaved = useUnsavedGuard();
  const wide = useMediaQuery("(min-width: 768px)");
  const searchId = useId();

  const [open, setOpen] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(context.event.slug);
  const [query, setQuery] = useState("");
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const currentSegment = pathname.split("/")[3] ?? null;
  const events = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    return context.switcherEvents.filter((e) => !q || `${e.name} ${e.year}`.toLocaleLowerCase("tr-TR").includes(q));
  }, [context.switcherEvents, query]);
  const selected = context.switcherEvents.find((e) => e.slug === selectedSlug) ?? context.switcherEvents[0];

  function hrefFor(slug: string, role: RoleKey): string {
    // Önizleme (/ui-galerisi): gerçek panel rotaları backend olmadan bağlam hatası verir.
    if (pathname.startsWith("/ui-galerisi")) return panelHref(slug, role, true);
    const { segment, fellBack } = targetAreaFor(role, currentSegment);
    const base = areaHref(slug, segment, role);
    return fellBack ? `${base}&bildirim=rol-degisti` : base;
  }

  function go(e: React.MouseEvent, href: string, isCurrent: boolean) {
    if (isCurrent) { e.preventDefault(); setOpen(false); return; }
    if (unsaved.isDirty()) { e.preventDefault(); setPendingHref(href); return; }
    setOpen(false);
  }

  const single = context.switcherEvents.length <= 1 && (selected?.roles.length ?? 0) <= 1;

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(o) => { setOpen(o); if (o) { setSelectedSlug(context.event.slug); setQuery(""); } }}
        variant={wide ? "dialog" : "drawer"}
        title="Etkinlik ve rol seç"
        trigger={
          <button type="button" className={styles.trigger} aria-haspopup="dialog">
            <span className={styles.triggerText}>{context.event.name} / {ROLE_LABEL[context.activeRole]}</span>
            <span aria-hidden="true">▾</span>
          </button>
        }
      >
        {context.switcherEvents.length === 0 ? (
          <p className={styles.empty}>Henüz atanmış bir etkinliğin yok.</p>
        ) : (
          <div className={styles.columns}>
            <section aria-labelledby={`${searchId}-ev`} className={styles.col}>
              <h3 id={`${searchId}-ev`} className={styles.h}>Etkinlikler</h3>
              <label htmlFor={searchId} className={styles.srOnly}>Etkinlik ara</label>
              <input id={searchId} type="search" className={styles.search} placeholder="Etkinlik ara"
                value={query} onChange={(e) => setQuery(e.target.value)} />
              {events.length === 0 && <p className={styles.empty}>Aramayla eşleşen etkinlik yok.</p>}
              <ul className={styles.list}>
                {events.map((e) => (
                  <li key={e.slug}>
                    <button type="button" className={styles.item} aria-pressed={e.slug === selected?.slug}
                      onClick={() => setSelectedSlug(e.slug)}>
                      <span className={styles.itemName}>{e.name} {e.year}</span>
                      <StatusBadge tone={e.stage === "archived" ? "archived" : "info"}>{STAGE_LABEL[e.stage]}</StatusBadge>
                      {e.slug === context.event.slug && <span className={styles.current}>Şu an buradasın</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            {selected && (
              <section aria-labelledby={`${searchId}-rl`} className={styles.col}>
                <h3 id={`${searchId}-rl`} className={styles.h}>Bu etkinlikteki rollerin</h3>
                <ul className={styles.list}>
                  {selected.roles.map((role) => {
                    const isCurrent = selected.slug === context.event.slug && role === context.activeRole;
                    return (
                      <li key={role}>
                        <Link href={hrefFor(selected.slug, role)} className={styles.item}
                          aria-current={isCurrent ? "true" : undefined}
                          onClick={(e) => go(e, hrefFor(selected.slug, role), isCurrent)}>
                          <span className={styles.itemName}>{ROLE_LABEL[role]}</span>
                          {isCurrent && <span className={styles.current}>Aktif rol</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </div>
        )}
        {single && context.switcherEvents.length > 0 && (
          <p className={styles.hint}>Bu etkinlikte yalnızca bir rolün var.</p>
        )}
        <p className={styles.footer}>
          <Link href="/lobi" onClick={(e) => go(e, "/lobi", false)}>Tüm etkinliklere dön</Link>
        </p>
      </Dialog>

      <Dialog open={pendingHref !== null} onOpenChange={(o) => { if (!o) setPendingHref(null); }}
        title="Kaydedilmemiş değişiklikler"
        description="Kaydedilmemiş değişikliklerin var. Bağlamı değiştirirsen bu değişiklikler kaybolabilir.">
        <div className={styles.confirmRow}>
          <Button onClick={() => setPendingHref(null)}>Burada kal</Button>
          <Button variant="danger" onClick={() => { const h = pendingHref; setPendingHref(null); setOpen(false); if (h) router.push(h); }}>
            Yine de geç
          </Button>
        </div>
      </Dialog>
    </>
  );
}
