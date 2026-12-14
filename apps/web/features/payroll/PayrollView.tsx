import { formatTrDateTime } from "@/lib/format-date";
import type { PayrollData } from "./mapping";
import styles from "./PayrollView.module.css";

/** Salt okunur defter: onaylı satır değişmez, değişiklik ayrı "Düzeltme" satırı olarak görünür. */
export function PayrollView({ data }: { data: PayrollData }) {
  return (
    <div className={styles.page}>
      <dl className={styles.summary}>
        <div className={styles.card}><dt>Tahakkuk eden</dt><dd>{data.accrued}</dd></div>
        <div className={styles.card}><dt>Ödenen</dt><dd>{data.paid}</dd></div>
        <div className={styles.card}><dt>Kalan bakiye</dt><dd>{data.balance}</dd></div>
      </dl>
      <section aria-labelledby="pay-list">
        <h2 id="pay-list" className={styles.h2}>Hareketler</h2>
        {data.rows.length === 0 ? (
          <p className={styles.muted}>Henüz onaylanmış süre veya ödeme yok.</p>
        ) : (
          <table className={styles.table}>
            <thead><tr><th scope="col">Kayıt</th><th scope="col">Tarih</th><th scope="col">Süre</th><th scope="col">Tarife</th><th scope="col" className={styles.num}>Tutar</th></tr></thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row">
                    {r.title}
                    {r.title !== r.kindLabel && <span className={styles.sub}>{r.kindLabel}</span>}
                    {r.note && <span className={styles.sub}>{r.note}</span>}
                  </th>
                  <td><time dateTime={r.at}>{formatTrDateTime(r.at)}</time></td>
                  <td>{r.duration ?? "-"}</td>
                  <td>{r.rate ?? "-"}</td>
                  <td className={styles.num}>{r.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
