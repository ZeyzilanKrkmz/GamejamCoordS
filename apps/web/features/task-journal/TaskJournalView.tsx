import Link from "next/link";
import type { ReactNode } from "react";
import { Skeleton, StateMessage } from "@/ui";
import { cx } from "@/ui/cx";
import { formatTrDateTime } from "@/lib/format-date";
import { livePanelLinks } from "@/lib/panel-links";
import type { PanelLinks } from "@/lib/panel-links";
import { ActivityGrid } from "./ActivityGrid";
import { QuestCard } from "./QuestCard";
import { KIND_LABEL } from "./labels";
import type { JournalScope, JournalSection, JournalView, Quest, TaskJournalData, TaskStatus } from "./types";
import styles from "./TaskJournalView.module.css";

const VIEWS: Array<{ key: JournalView; label: string }> = [
  { key: "bugun", label: "Bugün" }, { key: "gunluk", label: "Günlük" }, { key: "katki", label: "Katkı izi" },
];
const GROUPS: Array<{ title: string; statuses: TaskStatus[] }> = [
  { title: "Sıradaki", statuses: ["ready"] },
  { title: "Devam eden", statuses: ["in_progress"] },
  { title: "İnceleme bekleyen", statuses: ["in_review"] },
  { title: "Kilitli", statuses: ["locked"] },
  { title: "Tamamlanan ve kapanan", statuses: ["done", "expired", "cancelled"] },
];

function Block<T>({ s, empty, render, retry }: { s: JournalSection<T>; empty: ReactNode; render: (d: T) => ReactNode; retry: string }) {
  if (s.status === "loading") return <div aria-busy="true" className={styles.stack}><Skeleton height={24} width="50%" /><Skeleton height={96} /></div>;
  if (s.status === "empty") return <>{empty}</>;
  if (s.status === "error")
    return (
      <StateMessage kind="error" title="Bu bölüm şu anda yüklenemedi." correlationId={s.correlationId}
        action={<a href={retry} className={styles.retry}>Tekrar dene</a>}>
        Diğer alanları kullanmaya devam edebilirsin.
      </StateMessage>
    );
  return <>{render(s.data)}</>;
}

interface Props {
  eventSlug: string;
  /** Önizleme: bağlantı üreticisi. Varsayılan gerçek /panel rotalarıdır. */
  links?: PanelLinks;
  data: TaskJournalData;
  view: JournalView;
  scope: JournalScope;
  /** "Yeni devlog yaz" diyalog düğmesi (client). */
  devlogAction?: ReactNode;
}

export function TaskJournalView({ eventSlug, data, view, scope, devlogAction, links = livePanelLinks(eventSlug) }: Props) {
  const href = (v: JournalView, sc: JournalScope = scope) => links("gorev-gunlugu", { rol: "participant", gorunum: v, kapsam: sc });
  const retry = href(view);

  return (
    <div className={styles.page}>
      <Block s={data.summary} retry={retry}
        empty={<p className={styles.muted}>Özet henüz yok.</p>}
        render={(s) => (
          <section className={styles.summary} aria-label="Özet">
            <p><strong>Gün {s.eventDay}/{s.eventDays}</strong></p>
            <p><strong>{s.tasksDone}/{s.tasksTotal}</strong> görev tamamlandı</p>
            <p>{s.activeDays > 0 ? `${s.activeDays} aktif gün` : "Yeni bir seri bugün başlayabilir."}</p>
            {s.nextMilestone && <p>Sıradaki kilometre taşı: {s.nextMilestone}</p>}
            {devlogAction}
          </section>
        )} />

      <div className={styles.controls}>
        <nav aria-label="Görünüm" className={styles.seg}>
          {VIEWS.map((v) => (
            <Link key={v.key} href={href(v.key)} aria-current={v.key === view ? "page" : undefined}
              className={cx(styles.segLink, v.key === view && styles.segActive)}>{v.label}</Link>
          ))}
        </nav>
        <nav aria-label="Kapsam" className={styles.seg}>
          {(["ben", "takim"] as const).map((sc) => (
            <Link key={sc} href={href(view, sc)} aria-current={sc === scope ? "true" : undefined}
              className={cx(styles.segLink, sc === scope && styles.segActive)}>{sc === "ben" ? "Ben" : "Takımım"}</Link>
          ))}
        </nav>
      </div>

      {view === "bugun" && (
        <Block s={data.today} retry={retry}
          empty={<StateMessage kind="empty" title="Bugün için açık görevin yok.">Yeni görev geldiğinde burada göreceksin. Takım günlüğüne bir not da ekleyebilirsin.</StateMessage>}
          render={(quests: Quest[]) => (
            <div className={styles.stack}>
              {GROUPS.map((g) => {
                const items = quests.filter((q) => g.statuses.includes(q.status));
                if (!items.length) return null;
                return (
                  <section key={g.title} aria-labelledby={`g-${g.title}`}>
                    <h2 id={`g-${g.title}`} className={styles.h2}>{g.title}</h2>
                    <div className={styles.cards}>{items.map((q) => <QuestCard key={q.id} quest={q} />)}</div>
                  </section>
                );
              })}
            </div>
          )} />
      )}

      {view === "gunluk" && (
        <Block s={data.journal} retry={retry}
          empty={<StateMessage kind="empty" title="Günlükte henüz kayıt yok.">İlk devlogunu yazdığında burada görünür.</StateMessage>}
          render={(entries) => (
            <ol className={styles.timeline}>
              {entries.map((e) => (
                <li key={e.id} className={styles.entry}>
                  <time className={styles.mono} dateTime={e.at}>{formatTrDateTime(e.at)}</time>
                  <div>
                    <p className={styles.entryTitle}><span className={styles.kind}>{KIND_LABEL[e.kind]}</span> {e.title}</p>
                    <p className={styles.muted}>
                      {e.actor}{e.taskTitle ? ` · ${e.taskTitle}` : ""} · {e.visibility === "team" ? "Takım görür" : "Yalnız sen"}
                      {e.evidenceHref && <> · <Link href={e.evidenceHref}>Kanıt</Link></>}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )} />
      )}

      {view === "katki" && (
        <section aria-labelledby="katki-h"><h2 id="katki-h" className={styles.h2}>Katkı izi</h2><ActivityGrid state={data.activity} retryHref={retry} /></section>
      )}
    </div>
  );
}
