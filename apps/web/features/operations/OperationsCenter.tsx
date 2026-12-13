import Link from "next/link";
import { ButtonLink, CriticalDate, Skeleton, StateMessage, StatusBadge } from "@/ui";
import type { BadgeTone } from "@/ui";
import type { OpsCard, OpsOverview, Urgency } from "./types";
import styles from "./OperationsCenter.module.css";

const GROUPS: Array<{ key: Urgency; title: string }> = [
  { key: "now", title: "Şimdi" }, { key: "soon", title: "Yakında" }, { key: "watch", title: "İzle" },
];
const SEV: Record<"ok" | "warn" | "danger", { text: string; tone: BadgeTone }> = {
  ok: { text: "Sorun yok", tone: "success" }, warn: { text: "Dikkat", tone: "warning" }, danger: { text: "Acil", tone: "danger" },
};

function Card({ c }: { c: OpsCard }) {
  const s = c.state;
  return (
    <li className={styles.card} aria-labelledby={`oc-${c.id}`}>
      <h3 id={`oc-${c.id}`} className={styles.h3}>{c.title}</h3>
      {s.status === "loading" && <div aria-busy="true"><Skeleton height={28} /></div>}
      {s.status === "error" && (
        <p className={styles.err} role="status">
          Bu bölüm şu anda yüklenemedi. Diğer kartlar çalışmaya devam ediyor.
          {s.correlationId ? ` Sorun sürerse destek ekibine şu kodu ilet: ${s.correlationId}` : ""}
        </p>
      )}
      {s.status === "ready" && (
        <>
          <p className={styles.value}>{s.value}</p>
          {s.severity && <p><StatusBadge tone={SEV[s.severity].tone}>{SEV[s.severity].text}</StatusBadge></p>}
          {s.detail && <p className={styles.muted}>{s.detail}</p>}
        </>
      )}
      {c.href && s.status !== "loading" && <Link href={c.href} className={styles.link}>{c.hrefLabel ?? "Ayrıntı"}<span className={styles.sr}>: {c.title}</span></Link>}
    </li>
  );
}

/** Sunucu bileşeni. Grup başlıkları metindir (renge bağımlı değil). Aşama başına en fazla BİR primary eylem. */
export function OperationsCenter({ data }: { data: OpsOverview }) {
  const p = data.primary;
  return (
    <div className={styles.page}>
      {p && ("locked" in p ? (
        <section className={styles.lock} aria-labelledby="oc-lock">
          <h2 id="oc-lock" className={styles.h2}>Henüz açılamaz</h2>
          <p>{p.reason}</p>
          {p.unlocksAt && <CriticalDate label="Açılış" at={p.unlocksAt} />}
        </section>
      ) : (
        <div><ButtonLink href={p.href} variant="primary">{p.label}</ButtonLink></div>
      ))}
      {data.cards.length === 0 ? <StateMessage kind="empty" title="Bu aşamada izlenecek bir şey yok." /> : GROUPS.map((g) => {
        const items = data.cards.filter((c) => c.urgency === g.key);
        if (items.length === 0) return null;
        return (
          <section key={g.key} aria-labelledby={`og-${g.key}`}>
            <h2 id={`og-${g.key}`} className={styles.h2}>{g.title}</h2>
            <ul className={styles.grid}>{items.map((c) => <Card key={c.id} c={c} />)}</ul>
          </section>
        );
      })}
    </div>
  );
}
