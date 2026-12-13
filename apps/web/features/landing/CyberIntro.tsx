"use client";

import { useEffect, useRef } from "react";
import { JamDino } from "@/features/companion";
import styles from "./CyberIntro.module.css";

export type IntroPhase = "pending" | "offline" | "breach";

interface CyberIntroProps {
  phase: IntroPhase;
  onBreach: () => void;
  onSkip: () => void;
}

export function CyberIntro({ phase, onBreach, onSkip }: CyberIntroProps) {
  const ref = useRef<HTMLDivElement>(null);
  const breach = phase === "breach";

  useEffect(() => {
    if (phase === "offline") ref.current?.focus();
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === "Escape") return onSkip();
      if (e.key !== " " && e.key !== "Enter") return;
      if (e.target instanceof HTMLElement && e.target.closest("a, button")) return;
      e.preventDefault();
      onBreach();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBreach, onSkip]);

  return (
    <div
      ref={ref}
      className={styles.overlay}
      data-phase={phase}
      role="dialog"
      aria-modal="true"
      aria-label="Açılış sekansı"
      tabIndex={-1}
      onClick={onBreach}
    >
      <div className={styles.terminal}>
        <JamDino state={breach ? "jump" : "idle"} scale={4} glow={breach} />
        <p className={breach ? styles.online : styles.offline} role="status">
          {breach ? "SYS.OVERRIDE // CONNECTION_ESTABLISHED" : "ERR_INTERNET_DISCONNECTED"}
        </p>
        <p className={styles.hint}>Bu bir açılış animasyonu. Devam etmek için Space, Enter ya da tıkla.</p>
      </div>
      <button type="button" className={styles.skip} onClick={(e) => { e.stopPropagation(); onSkip(); }}>
        ATLA [ESC]
      </button>
    </div>
  );
}
