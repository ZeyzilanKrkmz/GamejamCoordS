import type { ReactNode } from "react";
import { cx } from "../cx";
import styles from "./StateMessage.module.css";

export type StateKind = "empty" | "error" | "permission" | "readonly";

interface StateMessageProps {
  kind: StateKind;
  title: string;
  children?: ReactNode;
  /** Sonraki eylem (ornegin Tekrar dene / Lobiye don). */
  action?: ReactNode;
  /** Hata durumunda kopyalanabilir destek kimligi. */
  correlationId?: string;
}

export function StateMessage({ kind, title, children, action, correlationId }: StateMessageProps) {
  return (
    <section className={cx(styles.state, styles[kind])} role={kind === "error" ? "alert" : undefined}>
      <h2 className={styles.title}>{title}</h2>
      {children && <p className={styles.body}>{children}</p>}
      {correlationId && (
        <p className={styles.body}>
          Sorun sürerse destek ekibine şu kodu ilet: <code>{correlationId}</code>
        </p>
      )}
      {action && <div className={styles.action}>{action}</div>}
    </section>
  );
}
