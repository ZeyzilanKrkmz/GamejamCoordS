import type { ReactNode } from "react";
import styles from "./IndexCard.module.css";

/** `01 //` numaralı kart listesi. */
export function IndexCardGrid({ children }: { children: ReactNode }) {
  return <ol className={styles.grid}>{children}</ol>;
}

export function IndexCard({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  return (
    <li className={styles.card}>
      <h3 className={styles.title}><span aria-hidden="true">{`${String(index).padStart(2, "0")} // `}</span>{title}</h3>
      <p>{children}</p>
    </li>
  );
}
