"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Button } from "@/ui";
import type { RoleKey } from "@/features/event-shell/types";
import { formatTrDateTime, formatTrTime } from "@/lib/format-date";
import { AttendanceJoinDialog } from "./AttendanceJoinDialog";
import type { AttendanceQuick, JoinSubmit } from "./types";
import styles from "./AttendanceQuickAction.module.css";

interface Props {
  role: RoleKey;
  eventSlug: string;
  state: AttendanceQuick;
  onSubmit: JoinSubmit;
  /** 02/05: hızlı eylem birincil yeşil. 04 "sayfada tek primary" ile gerilim ürün kararına bağlı. */
  emphasis?: "primary" | "secondary";
  /** Önizleme: yoklama sayfası adresi (serileştirilebilir). Varsayılan gerçek /panel rotasıdır. */
  href?: string;
}

/**
 * Role göre varyant (05 §4): katılımcı = katıl; eğitmen/yrd. = başlat/yönet; organizatör = izle;
 * diğerleri = gösterilmez. Sunucudan sonuç gelmeden "Katılım alındı" göstermez.
 */
export function AttendanceQuickAction({ role, eventSlug, state, onSubmit, emphasis = "primary", href: hrefOverride }: Props) {
  const [open, setOpen] = useState(false);
  const helpId = useId(); // sayfada iki hızlı eylem olabilir (üst bar + içerik)
  const [joined, setJoined] = useState<{ at: string; label: "Katılım alındı" | "Katılım alınmış" } | null>(null);
  const href = hrefOverride ?? `/panel/${encodeURIComponent(eventSlug)}/yoklama?rol=${encodeURIComponent(role)}`;

  if (role === "instructor" || role === "assistant_instructor") {
    return (
      <Link className={styles.link} href={href}>
        {state.state === "active" ? "Katılım oturumunu yönet" : "Katılım oturumu oluştur"}
      </Link>
    );
  }
  if (role === "organizer" || role === "system_admin") {
    return state.state === "active" ? <Link className={styles.link} href={href}>Aktif katılım oturumunu izle</Link> : null;
  }
  if (role !== "participant") return null;

  const done = joined ?? (state.state === "joined" ? { at: state.at, label: "Katılım alındı" as const } : null);
  return (
    <>
      {done ? (
        <div className={styles.wrap}>
          <Button disabled>{done.label}</Button>
          <p className={styles.help}>Kayıt saati: {formatTrTime(done.at)}</p>
        </div>
      ) : state.state === "closed" ? (
        <div className={styles.wrap}>
          <Button disabled aria-describedby={helpId}>Katılım kaydı kapalı</Button>
          <p id={helpId} className={styles.help}>
            Şu anda katılım kaydı alınan aktif bir oturum bulunmuyor.
            {state.nextSession && <> Sonraki: {state.nextSession.name}, {formatTrDateTime(state.nextSession.at)}.</>}
          </p>
        </div>
      ) : (
        <Button variant={emphasis} onClick={() => setOpen(true)} aria-haspopup="dialog">Katılım kaydı oluştur</Button>
      )}
      <AttendanceJoinDialog open={open} onOpenChange={setOpen} sessionName={state.state === "closed" ? "" : state.sessionName}
        onSubmit={onSubmit}
        onJoined={(o) => setJoined({ at: o.kind === "success" ? o.at : o.firstAt, label: o.kind === "success" ? "Katılım alındı" : "Katılım alınmış" })} />
    </>
  );
}
