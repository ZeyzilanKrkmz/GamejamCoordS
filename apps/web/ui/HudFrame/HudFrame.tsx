import type { ReactNode } from "react";
import { cx } from "../cx";
import styles from "./HudFrame.module.css";

/** Köşe nişangahlı çerçeve. `terminal` varyantı koyu, mono yüzey verir. */
export function HudFrame({ variant = "plain", children }: { variant?: "plain" | "terminal"; children: ReactNode }) {
  return <div className={cx(styles.frame, variant === "terminal" && styles.terminal)}>{children}</div>;
}
