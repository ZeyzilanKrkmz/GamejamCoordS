import { DemoBadge } from "@/ui";
import { METRICS } from "./demo/demo-data";
import styles from "./Landing.module.css";

/** Herkese açık metrik ucu yok: sayılar sabittir ve görünür biçimde DEMO olarak etiketlenir. */
export function Telemetry() {
  return (
    <section className={styles.telemetry} aria-label="Etkinlik telemetrisi (demo verisi)">
      <div className={styles.telemetryHead}>
        <span>SYS.STATUS: ACTIVE</span>
        <DemoBadge />
      </div>
      <dl className={styles.metrics}>
        {METRICS.map((m) => (
          <div key={m.label}>
            <dt>{m.label}</dt>
            <dd>{m.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
