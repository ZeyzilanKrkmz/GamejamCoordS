import Link from "next/link";
import type { ReactNode } from "react";
import { StateMessage } from "../StateMessage";
import { Skeleton } from "../Skeleton";
import styles from "./DataTable.module.css";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  /** Sıralama bağlantısı (sunucu sıralar). Verilirse başlık link olur ve aria-sort yönetilir. */
  sortHref?: string;
  sortDir?: "ascending" | "descending";
  /** Satırın başlık hücresi (scope=row). */
  rowHeader?: boolean;
}

export type TableState = "ready" | "loading" | "empty" | "filtered-empty" | "error";

interface Props<T> {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  state?: TableState;
  emptyText?: string;
  clearFiltersHref?: string;
  retryHref?: string;
  correlationId?: string;
  /** Toplam ve sayfalama. */
  total?: number;
  pagination?: { page: number; pageCount: number; hrefFor: (p: number) => string };
}

/**
 * Yükleme, boş, filtre sonucu yok ve hata birbirinden ayrıdır. Mobilde kritik alanları koruyan kart
 * görünümü (data-label). Satır eylemleri adlandırılmalı ve klavyeyle erişilebilir olmalıdır.
 */
export function DataTable<T>({ caption, columns, rows, rowKey, state = "ready", emptyText, clearFiltersHref, retryHref, correlationId, total, pagination }: Props<T>) {
  if (state === "loading") return <div aria-busy="true" className={styles.skel}><Skeleton height={32} /><Skeleton height={56} /><Skeleton height={56} /></div>;
  if (state === "error")
    return (
      <StateMessage kind="error" title="Bu bölüm şu anda yüklenemedi." correlationId={correlationId}
        action={retryHref ? <a className={styles.link} href={retryHref}>Tekrar dene</a> : undefined}>
        Diğer alanları kullanmaya devam edebilirsin.
      </StateMessage>
    );
  if (state === "filtered-empty")
    return <StateMessage kind="empty" title="Filtrene uyan kayıt yok."
      action={clearFiltersHref ? <a className={styles.link} href={clearFiltersHref}>Filtreleri temizle</a> : undefined} />;
  if (state === "empty" || rows.length === 0) return <StateMessage kind="empty" title={emptyText ?? "Henüz kayıt yok."} />;

  return (
    <div>
      <div className={styles.wrap}>
        <table className={styles.table}>
          <caption className={styles.caption}>{caption}{total !== undefined && <span className={styles.total}> · toplam {total}</span>}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" aria-sort={c.sortHref ? (c.sortDir ?? "none") : undefined}>
                  {c.sortHref ? <Link href={c.sortHref}>{c.header}{c.sortDir === "ascending" ? " ↑" : c.sortDir === "descending" ? " ↓" : ""}</Link> : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={rowKey(r)}>
                {columns.map((c) => c.rowHeader
                  ? <th key={c.key} scope="row" data-label={c.header}>{c.render(r)}</th>
                  : <td key={c.key} data-label={c.header}>{c.render(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && pagination.pageCount > 1 && (
        <nav aria-label="Sayfalama" className={styles.pager}>
          {pagination.page > 1 && <Link href={pagination.hrefFor(pagination.page - 1)}>Önceki</Link>}
          <span>Sayfa {pagination.page}/{pagination.pageCount}</span>
          {pagination.page < pagination.pageCount && <Link href={pagination.hrefFor(pagination.page + 1)}>Sonraki</Link>}
        </nav>
      )}
    </div>
  );
}
