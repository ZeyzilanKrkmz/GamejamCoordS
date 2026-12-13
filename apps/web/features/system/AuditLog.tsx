import { DataTable } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import type { AuditFilters, AuditPage } from "./types";
import styles from "./System.module.css";

const FIELDS: Array<{ name: keyof AuditFilters; label: string }> = [
  { name: "kisi", label: "Kişi" }, { name: "etkinlik", label: "Etkinlik" }, { name: "eylem", label: "Eylem" },
  { name: "kaynak", label: "Kaynak" }, { name: "kod", label: "Correlation ID" },
];

function href(f: AuditFilters, page: number) {
  const q = new URLSearchParams({ bolum: "denetim" });
  for (const [k, v] of Object.entries(f)) if (v) q.set(k, v);
  if (page > 1) q.set("sayfa", String(page));
  return `?${q.toString()}`;
}

/** Sunucu bileşeni; filtreler GET formu (JS gerektirmez, URL paylaşılabilir). */
export function AuditLog({ data, filters }: { data: AuditPage; filters: AuditFilters }) {
  const active = Object.values(filters).some(Boolean);
  return (
    <div className={styles.stack}>
      <form method="get" className={styles.filters} aria-label="Denetim kaydı filtreleri">
        <input type="hidden" name="bolum" value="denetim" />
        {FIELDS.map((f) => (
          <label key={f.name} className={styles.filter}>{f.label}
            <input name={f.name} defaultValue={filters[f.name] ?? ""} />
          </label>
        ))}
        <button type="submit" className={styles.apply}>Filtrele</button>
      </form>
      <DataTable caption="Denetim kaydı" total={data.total} rows={data.entries} rowKey={(e) => e.id}
        state={data.entries.length === 0 ? (active ? "filtered-empty" : "empty") : "ready"}
        emptyText="Henüz denetim kaydı yok." clearFiltersHref="?bolum=denetim"
        pagination={{ page: data.page, pageCount: data.pageCount, hrefFor: (p) => href(filters, p) }}
        columns={[
          { key: "at", header: "Zaman", rowHeader: true, render: (e) => <time dateTime={e.at}>{formatTrDateTime(e.at)}</time> },
          { key: "actor", header: "Kişi", render: (e) => e.actor },
          { key: "event", header: "Etkinlik", render: (e) => e.eventName ?? "—" },
          { key: "action", header: "Eylem", render: (e) => e.action },
          { key: "res", header: "Kaynak", render: (e) => e.resource },
          { key: "cid", header: "Correlation ID", render: (e) => <code className={styles.code}>{e.correlationId}</code> },
        ]} />
    </div>
  );
}
