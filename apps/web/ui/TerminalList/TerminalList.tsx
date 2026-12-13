import styles from "./TerminalList.module.css";

/** Terminal çıktısı görünümünde numaralı liste. */
export function TerminalList({ command, items }: { command: string; items: readonly string[] }) {
  return (
    <>
      <p className={styles.prompt} aria-hidden="true">$ {command}</p>
      <ol className={styles.list}>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ol>
    </>
  );
}
