"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Dialog } from "@/ui";
import { ROLE_LABEL } from "@/features/event-shell/labels";
import type { RoleKey } from "@/features/event-shell/types";
import { panelHref } from "./panel-href";
import styles from "./EventCard.module.css";

/** Çok rollü etkinlikte rol seçimi menü/diyalogda yapılır; kartta iç içe etkileşimli öğe oluşmaz. */
export function RoleChooser({ slug, eventName, roles, preview = false }: { slug: string; eventName: string; roles: RoleKey[]; preview?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)} aria-haspopup="dialog">
        Rol seçerek devam et<span className={styles.srOnly}>: {eventName}</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Rol seç" description={`${eventName} etkinliğinde hangi rolle devam edeceksin?`}>
        <ul className={styles.roleList}>
          {roles.map((role) => (
            <li key={role}>
              <Link className={styles.roleLink} href={panelHref(slug, role, preview)}>
                {ROLE_LABEL[role]}
              </Link>
            </li>
          ))}
        </ul>
      </Dialog>
    </>
  );
}
