"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ActivityRails } from "@/features/event-shell/ActivityRails";
import { CyberIntro } from "./CyberIntro";
import type { IntroPhase } from "./CyberIntro";
import { CyberPreloader } from "./CyberPreloader";
import { ScrollRunner } from "./ScrollRunner";
import styles from "./Landing.module.css";

const SEEN_KEY = "gj-intro-seen";
const AUTO_BREACH_MS = 2200;
const BREACH_MS = 800;

type IntroVariant = "preload" | "offline";

/** `?intro=preload|offline`: görülmüş olsa da o sekansı yeniden oynatır (karşılaştırma için). */
function requestedVariant(): IntroVariant | null {
  const value = new URLSearchParams(window.location.search).get("intro");
  return value === "preload" || value === "offline" ? value : null;
}

function shouldSkip(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  if (requestedVariant()) return false;
  try {
    return window.sessionStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return false; // Depolama kapalı: sekans gösterilir, ATLA her zaman erişilebilir.
  }
}

function markSeen() {
  try {
    window.sessionStorage.setItem(SEEN_KEY, "1");
  } catch (error) {
    console.warn("Giriş sekansı durumu saklanamadı.", error);
  }
}

/** Etkileşimli ada: giriş sekansı, şerit ateşlemesi ve scroll rayı. İçerik sunucu bileşeni olarak kalır. */
export function IntroStage({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<IntroPhase | "done">("pending");
  const [ignite, setIgnite] = useState(false);
  const [variant, setVariant] = useState<IntroVariant>("preload");
  const focusContent = useRef(false);

  useLayoutEffect(() => {
    setVariant(requestedVariant() ?? "preload");
    setPhase(shouldSkip() ? "done" : "offline");
  }, []);

  const finish = useCallback((withWave: boolean) => {
    markSeen();
    setIgnite(withWave);
    focusContent.current = true;
    setPhase("done");
  }, []);
  const breach = useCallback(() => setPhase((p) => (p === "offline" ? "breach" : p)), []);
  const skip = useCallback(() => finish(false), [finish]);

  // Odak commit sonrası taşınır: inert kalkmadan focus() sessizce başarısız olur.
  useEffect(() => {
    if (phase !== "done" || !focusContent.current) return;
    focusContent.current = false;
    document.getElementById("icerik")?.focus({ preventScroll: true });
  }, [phase]);

  useEffect(() => {
    // Ön yükleyici kendi sayacıyla ilerler; zamanlayıcı yalnız perde geçişini bitirir.
    if (phase !== "breach" && !(phase === "offline" && variant === "offline")) return;
    const next = phase === "offline" ? breach : () => finish(true);
    const id = window.setTimeout(next, phase === "offline" ? AUTO_BREACH_MS : BREACH_MS);
    return () => window.clearTimeout(id);
  }, [phase, variant, breach, finish]);

  const blocking = phase === "offline" || phase === "breach";
  const Intro = variant === "offline" ? CyberIntro : CyberPreloader;

  return (
    <div className={styles.stage}>
      <ActivityRails ignite={ignite} />
      <div className={ignite ? styles.reveal : undefined} inert={blocking}>{children}</div>
      {phase === "done" ? <ScrollRunner /> : <Intro phase={phase} onBreach={breach} onSkip={skip} />}
    </div>
  );
}
