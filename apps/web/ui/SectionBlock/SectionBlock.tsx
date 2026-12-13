import type { ReactNode } from "react";
import styles from "./SectionBlock.module.css";

/** `// SEC_0n` etiketli bölüm. `runnerStop`: scroll koşucusunun durak noktası. */
export function SectionBlock({ id, code, title, runnerStop = false, children }: { id?: string; code: string; title: string; runnerStop?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={styles.block} data-flat>
      <p className={styles.kicker} aria-hidden="true">{`// ${code}`}</p>
      <h2 className={styles.title} data-runner-stop={runnerStop || undefined}>{title}</h2>
      {children}
    </section>
  );
}
