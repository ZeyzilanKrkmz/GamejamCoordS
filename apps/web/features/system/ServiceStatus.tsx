import { StateMessage, StatusBadge } from "@/ui";
import type { BadgeTone } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import type { ServiceHealth, ServiceStatusItem } from "./types";
import styles from "./System.module.css";

const H: Record<ServiceHealth, { text: string; tone: BadgeTone }> = {
  up: { text: "Çalışıyor", tone: "success" }, degraded: { text: "Yavaş", tone: "warning" }, down: { text: "Kapalı", tone: "danger" },
};

export function ServiceStatus({ items }: { items: ServiceStatusItem[] }) {
  if (items.length === 0) return <StateMessage kind="empty" title="Servis bilgisi yok." />;
  return (
    <ul className={styles.services}>
      {items.map((s) => (
        <li key={s.id} className={styles.service}>
          <div><p className={styles.name}>{s.name}</p><p className={styles.muted}>Son kontrol: {formatTrDateTime(s.checkedAt)}{s.note ? ` · ${s.note}` : ""}</p></div>
          <StatusBadge tone={H[s.health].tone}>{H[s.health].text}</StatusBadge>
        </li>
      ))}
    </ul>
  );
}
