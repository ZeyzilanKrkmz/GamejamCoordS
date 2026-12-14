import { DataTable, StatusBadge } from "@/ui";
import type { DemoBlock, DemoItem, DemoPage } from "./areas";
import styles from "./DemoAreaView.module.css";

function ItemTitle({ item }: { item: DemoItem }) {
  if (!item.href) return <p className={styles.title}>{item.title}</p>;
  return <a className={styles.link} href={item.href} download={item.download || undefined}>{item.title}{item.download ? " (indir)" : ""}</a>;
}

function Block({ block }: { block: DemoBlock }) {
  if (block.kind === "table") {
    const rows = block.rows.map((cells, id) => ({ id: String(id), cells }));
    return (
      <DataTable caption={block.title} rows={rows} rowKey={(r) => r.id}
        columns={block.columns.map((header, i) => ({ key: header, header, rowHeader: i === 0, render: (r: (typeof rows)[number]) => r.cells[i] }))} />
    );
  }
  return (
    <section aria-label={block.title}>
      <h2 className={styles.h2}>{block.title}</h2>
      {block.kind === "stats" ? (
        <dl className={styles.stats}>
          {block.items.map((s) => (
            <div key={s.label} className={styles.stat}>
              <dt>{s.label}</dt>
              <dd>{s.value}{s.note && <span className={styles.muted}>{s.note}</span>}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <ul className={styles.list}>
          {block.items.map((item) => (
            <li key={item.title} className={styles.item}>
              <div>
                <ItemTitle item={item} />
                {item.meta && <p className={styles.muted}>{item.meta}</p>}
                {item.body && <p>{item.body}</p>}
              </div>
              {item.badge && <StatusBadge tone={item.badge.tone}>{item.badge.text}</StatusBadge>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function DemoAreaView({ page }: { page: DemoPage }) {
  return <div className={styles.page}>{page.blocks.map((b) => <Block key={b.title} block={b} />)}</div>;
}
