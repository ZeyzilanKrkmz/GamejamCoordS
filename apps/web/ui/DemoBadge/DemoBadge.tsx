import styles from "./DemoBadge.module.css";

/** Gösterilen verinin gerçek olmadığını görünür biçimde belirtir. */
export function DemoBadge({ children = "DEMO VERİSİ" }: { children?: string }) {
  return <span className={styles.badge}>{children}</span>;
}
