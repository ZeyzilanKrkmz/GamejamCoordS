"use client";

import { useEffect, useState } from "react";
import { useMediaQuery } from "@/lib/use-media-query";
import { CriticalDate } from "../CriticalDate";
import styles from "./ThemeVault.module.css";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&@*<>/\\=+?";
const LENGTH = 18;
const PLACEHOLDER = "#".repeat(LENGTH);

/** Tamamen rastgele: gerçek tema metni bu bileşene hiç gelmez (prop'u yoktur). */
function randomGlyphs(): string {
  return Array.from({ length: LENGTH }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join("");
}

function useScramble(active: boolean): string {
  const [text, setText] = useState(PLACEHOLDER);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") setText(randomGlyphs());
    }, 110);
    return () => window.clearInterval(id);
  }, [active]);
  return active ? text : PLACEHOLDER;
}

/** Kalan milisaniye; hidrasyon öncesi ve geçersiz tarihte null. */
function useRemaining(revealAt?: string): number | null {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const target = revealAt ? Date.parse(revealAt) : Number.NaN;
    if (Number.isNaN(target)) return;
    const tick = () => setRemaining(Math.max(0, target - Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [revealAt]);
  return remaining;
}

function Countdown({ ms }: { ms: number }) {
  const total = Math.floor(ms / 1000);
  const parts: Array<[string, number]> = [
    ["gün", Math.floor(total / 86400)],
    ["saat", Math.floor(total / 3600) % 24],
    ["dk", Math.floor(total / 60) % 60],
    ["sn", total % 60],
  ];
  return (
    <dl className={styles.countdown}>
      {parts.map(([label, value]) => (
        <div key={label} className={styles.unit}>
          <dt>{label}</dt>
          <dd>{String(value).padStart(2, "0")}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface ThemeVaultProps {
  title: string;
  headingId: string;
  /** Yalnız görsel geri sayım; kilidi sunucu açar (ui-profile madde 3). */
  revealAt?: string;
}

export function ThemeVault({ title, headingId, revealAt }: ThemeVaultProps) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const glyphs = useScramble(!reduced);
  const remaining = useRemaining(revealAt);

  return (
    <div className={styles.frame} role="region" aria-labelledby={headingId}>
      <div className={styles.panel}>
        <h2 id={headingId} className={styles.title} data-runner-stop>{title}</h2>
        <p className={styles.status}>SYS.VAULT // KİLİTLİ</p>
        <p className={styles.cipher} aria-hidden="true">{glyphs}</p>
        {remaining !== 0 && <p className={styles.note}>Tema açıklanma zamanına kadar görünmez.</p>}
        {remaining !== null && remaining > 0 && <Countdown ms={remaining} />}
        {remaining === 0 && <p className={styles.note}>Açıklanma zamanı geldi. Tema yayımlandığında burada görünür.</p>}
        {revealAt ? <CriticalDate label="Açıklanma" at={revealAt} /> : <p className={styles.note}>Açıklanma zamanı henüz duyurulmadı.</p>}
      </div>
    </div>
  );
}
