"use client";

import { useEffect, useState } from "react";
import { JamDino } from "./JamDino";
import { useCompanion } from "./CompanionProvider";
import styles from "./CompanionLane.module.css";

/**
 * Ayrılmış piksel şerit: yüksekliği önceden ayrılır (CLS yok), kritik mesaj/CTA taşımaz,
 * içeriğin üstüne çıkmaz, sayfada tek örnek. Dinozor dekoratiftir; balon ayrı DOM metnidir.
 */
export function CompanionLane() {
  const { state, message, walked, markWalked } = useCompanion();
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(m.matches);
    if (m.matches) markWalked();
  }, [markWalked]);

  useEffect(() => {
    const h = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", h);
    return () => document.removeEventListener("visibilitychange", h);
  }, []);

  const walking = state === "walk" && !walked && !reduced;
  const effective = reduced ? "idle" : walking ? "walk" : state === "walk" ? "idle" : state;
  const animated = !reduced && effective === "idle" ? "walk" : effective;

  return (
    <div className={styles.lane} data-companion-lane data-paused={!visible || undefined}>
      <div className={styles.ground} aria-hidden="true" />
      <div
        className={`${styles.actor} ${walking ? styles.patrol : styles.wander}`}
        onAnimationEnd={(e) => { if (e.target === e.currentTarget && walking) markWalked(); }}
        aria-hidden="true"
      >
        <JamDino state={animated} />
      </div>
      <p className={styles.bubble} role="status" aria-live="polite">{message ?? ""}</p>
    </div>
  );
}
