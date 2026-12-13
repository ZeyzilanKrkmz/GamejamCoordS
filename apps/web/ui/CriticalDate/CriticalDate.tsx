import { formatTrDateTime } from "@/lib/format-date";
import styles from "./CriticalDate.module.css";

/**
 * Mutlak tarih + saat dilimi. Göreli süre ("2 saat kaldı") bilerek yok: istemci saatine bağlı
 * olur ve karar sunucudadır; geri sayım gerektiğinde ayrı client bileşeni olarak eklenecek.
 */
export function CriticalDate({ label, at }: { label: string; at: string }) {
  const text = formatTrDateTime(at);
  if (!text) return null;
  return (
    <p className={styles.date}>
      <span className={styles.label}>{label}: </span>
      <time dateTime={at}>{text}</time> <span className={styles.tz}>(Türkiye saati)</span>
    </p>
  );
}
