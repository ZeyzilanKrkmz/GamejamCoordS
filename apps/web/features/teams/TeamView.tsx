import { CriticalDate, StateMessage, StatusBadge } from "@/ui";
import type { TeamOverview } from "./types";
import styles from "./TeamView.module.css";

/**
 * Tema kilidi: "locked" iken tema metni HİÇ render edilmez (payload'da da olmamalı). Açılış tarihi gösterilir,
 * ama alan istemci saatine göre açılmaz; sunucu "revealed" döndürünce görünür.
 */
export function TeamView({ team }: { team: TeamOverview }) {
  const c = team.creative;
  return (
    <div className={styles.page}>
      {team.formation === "none" ? (
        <StateMessage kind="empty" title="Henüz bir takımın yok.">{team.formationNote ?? "Takımlar kurulduğunda burada göreceksin."}</StateMessage>
      ) : (
        <section aria-labelledby="tm-h" className={styles.card}>
          <h2 id="tm-h" className={styles.h2}>{team.name}</h2>
          <p><StatusBadge tone={team.formation === "formed" ? "success" : "info"}>{team.formation === "formed" ? "Takım kuruldu" : "Takım kuruluyor"}</StatusBadge></p>
          {team.formationNote && <p className={styles.muted}>{team.formationNote}</p>}
          <ul className={styles.list} aria-label="Takım üyeleri">
            {team.members.map((m) => (
              <li key={m.id} className={styles.member}>
                <span className={styles.name}>{m.name}{m.isYou ? " (sen)" : ""}</span>
                {m.role && <span className={styles.muted}>{m.role}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="tm-theme" className={styles.card}>
        <h2 id="tm-theme" className={styles.h2}>Tema ve kısıtlar</h2>
        {c.themeState === "locked" ? (
          <>
            <p><StatusBadge tone="locked">Kilitli</StatusBadge></p>
            <p className={styles.muted}>Tema açıklanma zamanına kadar görünmez.</p>
            {c.revealAt && <CriticalDate label="Açıklanma" at={c.revealAt} />}
          </>
        ) : (
          <>
            <p><StatusBadge tone="success">Açıklandı</StatusBadge></p>
            <p className={styles.theme}>{c.themeText}</p>
            {c.constraints && c.constraints.length > 0 && (
              <ul className={styles.list}>{c.constraints.map((k, i) => <li key={i}>{k}</li>)}</ul>
            )}
          </>
        )}
      </section>
    </div>
  );
}
