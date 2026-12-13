"use client";

import { useEffect, useRef, useState } from "react";
import { ContributionDino } from "./ContributionDino";
import { cx } from "@/ui/cx";
import type { IntroPhase } from "./CyberIntro";
import styles from "./CyberPreloader.module.css";

const TOTAL_SLASHES = 64;
const TICK_MS = 200;
const HOLD_MS = 700;
/** Adımlar dekoratiftir: gerçek yükleme ilerlemesini ölçmez. */
const CHECKS = [
  { label: "MESH_SYNC", doneAt: 35 },
  { label: "EXPLOIT_GUARD", doneAt: 75 },
  { label: "REALTIME_READY", doneAt: 100 },
];

const statusFor = (pct: number) =>
  pct >= 100 ? "✓ iteration_complete" : pct >= 75 ? "launching_scene" : pct >= 35 ? "validating_core" : "scanning_surface";

interface Props {
  /** `offline`: sayaç çalışıyor; `breach`: perde yukarı kayıyor. */
  phase: IntroPhase;
  onBreach: () => void;
  onSkip: () => void;
}

export function CyberPreloader({ phase, onBreach, onSkip }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const filled = Math.round((pct / 100) * TOTAL_SLASHES);
  const active = CHECKS.findIndex((c) => pct < c.doneAt);

  useEffect(() => {
    if (phase !== "offline") return;
    ref.current?.focus();
    const id = window.setInterval(() => setPct((p) => Math.min(100, p + 2 + Math.floor(Math.random() * 5))), TICK_MS);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (pct < 100 || phase !== "offline") return;
    const id = window.setTimeout(onBreach, HOLD_MS);
    return () => window.clearTimeout(id);
  }, [pct, phase, onBreach]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onSkip(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSkip]);

  return (
    <div ref={ref} className={styles.overlay} data-phase={phase} role="dialog" aria-modal="true" aria-label="Açılış sekansı" tabIndex={-1}>
      <div className={styles.topHud} lang="en">
        <span><span className={styles.liveDot} aria-hidden="true" />{"// AUTONOMOUS_NODE"}</span>
        <span>MODE :: XR_SEC_CORE</span>
      </div>

      <div className={styles.stage}>
        <div className={styles.frame}><ContributionDino /></div>
        <p className={styles.status} lang="en" role="status">{statusFor(pct)}</p>
        <ol className={styles.checks} lang="en">
          {CHECKS.map((check, i) => {
            const done = pct >= check.doneAt;
            return (
              <li key={check.label} className={cx(done && styles.verified, i === active && styles.active)}>
                {done ? "✓ " : `[0${i + 1}] `}{check.label}
              </li>
            );
          })}
        </ol>
      </div>

      <div className={styles.bottomHud}>
        <div className={styles.track} aria-hidden="true">
          <span className={styles.filled}>{"/".repeat(filled)}</span>
          <span className={styles.empty}>{"/".repeat(TOTAL_SLASHES - filled)}</span>
        </div>
        <div className={styles.meta}>
          <span lang="en">INITIALIZING NEURAL &amp; SECURITY LAYER -&gt;</span>
          <span className={styles.counter} aria-hidden="true">{String(pct).padStart(2, "0")}<small>/100</small></span>
        </div>
        <button type="button" className={styles.skip} onClick={onSkip}>ATLA [ESC]</button>
      </div>
    </div>
  );
}
