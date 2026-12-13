"use client";

import { BODY_RUNS, EYE, LEGS_A_RUNS, LEGS_B_RUNS, SPRITE_H, SPRITE_W } from "./sprite";
import type { PixelRun } from "./sprite";
import styles from "./JamDino.module.css";

export type DinoState = "idle" | "walk" | "run" | "jump" | "sleep" | "celebrate";

const FILL: Record<string, string> = {
  g: "var(--dino-body)",
  l: "var(--dino-edge)",
  d: "var(--dino-shadow)",
  p: "var(--dino-plate)",
  b: "var(--dino-band)",
  r: "var(--dino-cheek)",
  w: "var(--dino-eye-shine)",
  e: "var(--dino-eye)",
};

function Runs({ runs }: { runs: PixelRun[] }) {
  return <>{runs.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={1} style={{ fill: FILL[r.c] }} />)}</>;
}

/** Dekoratif: erişilebilir ağaçtan çıkarılır. Ürün mesajı DOM metni olarak ayrıca (CompanionLane) verilir. */
export function JamDino({ state, scale = 2, glow = false }: { state: DinoState; scale?: number; glow?: boolean }) {
  const sleeping = state === "sleep";
  return (
    <svg
      className={glow ? `${styles.dino} ${styles.glow}` : styles.dino}
      data-state={state}
      width={SPRITE_W * scale}
      height={SPRITE_H * scale}
      viewBox={`0 0 ${SPRITE_W} ${SPRITE_H}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <g className={sleeping ? styles.lowered : undefined}>
        <Runs runs={BODY_RUNS} />
        {/* Göz: kapalı (uyku) iken gövde pikseli çizilir; idle'da periyodik göz kırpma */}
        <rect className={styles.lid} x={EYE.x} y={EYE.y} width={1} height={1} style={{ fill: FILL.g }} />
      </g>
      <g className={styles.legsA}><Runs runs={LEGS_A_RUNS} /></g>
      <g className={styles.legsB}><Runs runs={LEGS_B_RUNS} /></g>
    </svg>
  );
}
