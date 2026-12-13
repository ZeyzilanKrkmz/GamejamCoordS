"use client";

import { useEffect, useRef, useState } from "react";
import { JamDino } from "@/features/companion";
import type { DinoState } from "@/features/companion";
import { useMediaQuery } from "@/lib/use-media-query";
import styles from "./ScrollRunner.module.css";

/** Kaydırma ilerlemesini CSS değişkenine yazar (her karede React render'ı yok). */
function useScrollRun(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [moving, setMoving] = useState(false);
  const [backward, setBackward] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let lastY = window.scrollY;
    let idle = 0;
    const paint = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      ref.current?.style.setProperty("--progress", progress.toFixed(4));
      ref.current?.toggleAttribute("data-arrived", progress > 0.98);
    };
    const onScroll = () => {
      paint();
      setBackward(window.scrollY < lastY);
      lastY = window.scrollY;
      setMoving(true);
      window.clearTimeout(idle);
      idle = window.setTimeout(() => setMoving(false), 160);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", paint);
    };
  }, [enabled]);

  return { ref, moving, backward };
}

/** Bölüm başlığı ([data-runner-stop]) ekranın orta bandına girince kısa zıplama. */
function useSectionJump(enabled: boolean): boolean {
  const [jumping, setJumping] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let timer = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      setJumping(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setJumping(false), 500);
    }, { rootMargin: "-30% 0px -40% 0px" });
    document.querySelectorAll("[data-runner-stop]").forEach((el) => observer.observe(el));
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [enabled]);
  return jumping;
}

export function ScrollRunner() {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { ref, moving, backward } = useScrollRun(!reduced);
  const jumping = useSectionJump(!reduced);
  const state: DinoState = reduced ? "idle" : jumping ? "jump" : moving ? "run" : "idle";

  return (
    <div ref={ref} className={styles.lane} aria-hidden="true">
      <div className={styles.ground} />
      <div className={styles.portal} />
      <div className={styles.actor}>
        <div className={backward ? styles.backward : undefined}>
          <JamDino state={state} glow />
        </div>
      </div>
    </div>
  );
}
