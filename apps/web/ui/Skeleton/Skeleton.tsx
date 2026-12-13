import type { CSSProperties } from "react";
import styles from "./Skeleton.module.css";

/** Nihai boyuta yakin ver (layout shift olmasin). Dekoratif: ekran okuyucudan gizli. */
export function Skeleton({ width, height }: { width?: CSSProperties["width"]; height: CSSProperties["height"] }) {
  return <span aria-hidden="true" className={styles.skeleton} style={{ width, height }} />;
}
