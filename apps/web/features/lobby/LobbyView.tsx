import { ButtonLink, StateMessage } from "@/ui";
import type { LobbyEvent } from "@/features/event-shell/types";
import { EventCard } from "./EventCard";
import styles from "./LobbyView.module.css";

/** GEÇİCİ gruplama (B-8): arşiv → Geçmiş; taslak → Yaklaşan; kalanı → Devam eden. */
function group(events: LobbyEvent[]) {
  return {
    ongoing: events.filter((e) => e.stage !== "archived" && e.stage !== "draft"),
    upcoming: events.filter((e) => e.stage === "draft"),
    archived: events.filter((e) => e.stage === "archived"),
  };
}

function Section({ title, events, preview }: { title: string; events: LobbyEvent[]; preview: boolean }) {
  if (events.length === 0) return null;
  return (
    <section className={styles.section} aria-labelledby={`sec-${title}`}>
      <h2 id={`sec-${title}`} className={styles.h2}>{title}</h2>
      <ul className={styles.grid}>
        {events.map((e) => <li key={e.id}><EventCard event={e} preview={preview} /></li>)}
      </ul>
    </section>
  );
}

export function LobbyView({ events, preview = false }: { events: LobbyEvent[]; preview?: boolean }) {
  const g = group(events);
  return (
    <div className={styles.page}>
      <h1 className={styles.h1}>Etkinlik çalışma alanınızı seçin</h1>
      {events.length === 0 ? (
        <StateMessage kind="empty" title="Henüz atanmış bir etkinliğin yok."
          action={<ButtonLink href="/etkinlikler">Açık etkinlikleri keşfet</ButtonLink>} />
      ) : (
        <>
          <Section title="Aktif etkinlikler" events={g.ongoing} preview={preview} />
          <Section title="Planlanan etkinlikler" events={g.upcoming} preview={preview} />
          <Section title="Arşivlenen etkinlikler" events={g.archived} preview={preview} />
        </>
      )}
    </div>
  );
}

export function LobbyUnavailable() {
  return (
    <div className={styles.page}>
      <h1 className={styles.h1}>Etkinlik çalışma alanınızı seçin</h1>
      <StateMessage kind="error" title="Etkinliklerin şu anda yüklenemedi."
        action={<ButtonLink href="/lobi" variant="primary">Listeyi yeniden yükle</ButtonLink>}>
        Etkinlik kayıtları geçici olarak görüntülenemiyor.
      </StateMessage>
    </div>
  );
}
