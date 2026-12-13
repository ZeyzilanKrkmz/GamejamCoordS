"use client";

import { useState } from "react";
import { DEVLOG, QUEST_STATES } from "./demo-data";
import { TerminalButton } from "@/ui";
import styles from "./Demo.module.css";

const WEEKS = 14;
const LEVELS = Array.from({ length: WEEKS * 7 }, (_, i) => ((i * 37 + 11) % 23) % 5);
const ACTIVE_DAYS = LEVELS.filter((level) => level > 0).length;

export function JournalDemo() {
  const [state, setState] = useState(0);
  const done = state === QUEST_STATES.length - 1;

  return (
    <div className={styles.split}>
      <div className={styles.box}>
        <h3 className={styles.h3}>Bugünün görevi</h3>
        <div className={styles.quest} data-done={done || undefined}>
          <strong>Ana karakter hareketi</strong>
          <span className={styles.tag}>{QUEST_STATES[state]}</span>
        </div>
        <TerminalButton onClick={() => setState(done ? 0 : state + 1)}>
          {done ? "Baştan başlat" : "Görevi ilerlet"}
        </TerminalButton>
        <p role="status">{done ? "Görev tamamlandı." : ""}</p>
        <p className={styles.muted}>Kilitli: &quot;Ses tasarımı&quot;. Açılma koşulu: ilk oynanabilir sahne.</p>
      </div>
      <div className={styles.box}>
        <h3 className={styles.h3}>Katkı izi</h3>
        <div className={styles.grid} aria-hidden="true">
          {LEVELS.map((level, i) => <span key={i} data-level={level} />)}
        </div>
        <p className={styles.muted}>Bu dönemde {ACTIVE_DAYS} aktif gün. Yoğunluk 0-4; liderlik tablosu yoktur.</p>
        <ul className={styles.rows}>
          {DEVLOG.map((d) => <li key={d.time}><span>{d.time} · {d.title}</span><span className={styles.muted}>{d.kind}</span></li>)}
        </ul>
      </div>
    </div>
  );
}
