"use client";

import { useState } from "react";
import { APPLICATION_STEPS, TEAM } from "./demo-data";
import { TerminalButton } from "@/ui";
import styles from "./Demo.module.css";

export function ApplicationDemo() {
  const [step, setStep] = useState(0);
  const last = step === APPLICATION_STEPS.length - 1;

  return (
    <div className={styles.split}>
      <div className={styles.box}>
        <h3 className={styles.h3}>Başvuru durumu</h3>
        <ol className={styles.steps}>
          {APPLICATION_STEPS.map((s, i) => (
            <li key={s.label} aria-current={i === step ? "step" : undefined} data-done={i < step || undefined}>{s.label}</li>
          ))}
        </ol>
        <p role="status">{APPLICATION_STEPS[step]?.message}</p>
        <TerminalButton onClick={() => setStep(last ? 0 : step + 1)}>
          {last ? "Baştan başlat" : "Sonraki adım"}
        </TerminalButton>
      </div>
      <div className={styles.box}>
        <h3 className={styles.h3}>Takım alanı</h3>
        <p className={styles.tag}>{last ? "Takım kuruldu" : "Kabul sonrası kurulur"}</p>
        <ul className={styles.rows} data-dim={!last || undefined}>
          {TEAM.map((m) => <li key={m.name}><span>{m.name}</span><span className={styles.muted}>{m.role}</span></li>)}
        </ul>
      </div>
    </div>
  );
}
