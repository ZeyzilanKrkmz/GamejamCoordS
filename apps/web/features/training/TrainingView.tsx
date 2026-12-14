import { StateMessage, StatusBadge } from "@/ui";
import type { BadgeTone } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import type { TrainingOverview, TrainingSession } from "./types";
import styles from "./TrainingView.module.css";

const SESSION: Record<TrainingSession["status"], { text: string; tone: BadgeTone }> = {
  upcoming: { text: "Yaklaşan", tone: "neutral" },
  live: { text: "Şu an açık", tone: "success" },
  done: { text: "Tamamlandı", tone: "archived" },
  cancelled: { text: "İptal edildi", tone: "danger" },
};
const ATT = { present: "Katıldın", absent: "Katılmadın", unknown: "Yoklama bilgisi yok" } as const;
const kb = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Sunucu bileşeni: etkileşim gerektirmeyen program, materyal ve S/C listesi. */
export function TrainingView({ data }: { data: TrainingOverview }) {
  return (
    <div className={styles.page}>
      <section aria-labelledby="t-prog">
        <h2 id="t-prog" className={styles.h2}>Program</h2>
        {data.sessions.length === 0 ? <StateMessage kind="empty" title="Henüz program yayınlanmadı." /> : (
          <ol className={styles.list}>
            {data.sessions.map((s) => (
              <li key={s.id} className={styles.item}>
                <div>
                  <p className={styles.title}>{s.title}</p>
                  <p className={styles.muted}><time dateTime={s.startsAt}>{formatTrDateTime(s.startsAt)}</time>{s.location ? ` · ${s.location}` : ""}</p>
                </div>
                <div className={styles.badges}>
                  <StatusBadge tone={SESSION[s.status].tone}>{SESSION[s.status].text}</StatusBadge>
                  {s.attendance && s.status === "done" && <span className={styles.muted}>{ATT[s.attendance]}</span>}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="t-mat">
        <h2 id="t-mat" className={styles.h2}>Materyaller</h2>
        {data.materials.length === 0 ? <StateMessage kind="empty" title="Henüz materyal yok." /> : (
          <ul className={styles.list}>
            {data.materials.map((m) => (
              <li key={m.id} className={styles.item}>
                <div>
                  <p className={styles.title}>{m.href ? <a href={m.href} download>{m.title}</a> : m.title}</p>
                  {m.sizeBytes ? <p className={styles.muted}>{kb(m.sizeBytes)}</p> : null}
                </div>
                {m.state === "published" ? <StatusBadge tone="success">Hazır</StatusBadge>
                  : m.state === "scanning" ? <StatusBadge tone="info">Güvenlik taraması sürüyor</StatusBadge>
                  : <StatusBadge tone="neutral">Şu anda açılamıyor</StatusBadge>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="t-qa">
        <h2 id="t-qa" className={styles.h2}>Soru-Cevap</h2>
        {data.qa.length === 0 ? <StateMessage kind="empty" title="Henüz soru yok." /> : (
          <ul className={styles.list}>
            {data.qa.map((q) => (
              <li key={q.id} className={styles.qa}>
                <p className={styles.title}>{q.question}</p>
                <p className={styles.muted}>{formatTrDateTime(q.askedAt)}</p>
                {q.answer ? <p>{q.answer}</p> : <p className={styles.muted}>Henüz yanıtlanmadı.</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
