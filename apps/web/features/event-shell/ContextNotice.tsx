"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import styles from "./ContextNotice.module.css";

/** Yalnız izinli anahtarlar; URL'den gelen serbest metin gösterilmez. */
const NOTICES: Record<string, string> = {
  "rol-degisti": "Rolün değiştiği için Genel sayfasına geçtik.",
  "rol-gecersiz": "Bu rol artık bu etkinlikte kullanılamıyor. Geçerli rolüne geçtik.",
  "yetki-degisti": "Bu alana erişimin değişmiş. Güncel rol ve izinlerini yeniledik.",
};

export function ContextNotice() {
  const key = useSearchParams().get("bildirim");
  const [dismissedFor, setDismissedFor] = useState<string | null>(null);
  const text = key ? NOTICES[key] : undefined;
  if (!text || dismissedFor === key) return null;
  return (
    <div className={styles.notice} role="status">
      <p className={styles.text}>{text}</p>
      <button type="button" className={styles.close} onClick={() => setDismissedFor(key)} aria-label="Bildirimi kapat">×</button>
    </div>
  );
}
