import type { ReactNode } from "react";
import { cx } from "../cx";
import styles from "./Badge.module.css";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger" | "locked" | "archived";

/** Her zaman metin icerir; renk durumdan turetilir. */
export function StatusBadge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={cx(styles.badge, styles[tone])}>{children}</span>;
}
