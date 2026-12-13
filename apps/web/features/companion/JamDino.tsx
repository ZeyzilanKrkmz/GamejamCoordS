"use client";

import { useId } from "react";
import { JamDinoArt } from "./JamDinoArt";
import styles from "./JamDino.module.css";

export type DinoState = "idle" | "walk" | "run" | "jump" | "sleep" | "celebrate";

const WIDTH = 26;
const HEIGHT = 24;

/**
 * Dekoratif: erişilebilir ağaçtan çıkarılır. Ürün mesajı DOM metni olarak ayrıca (CompanionLane) verilir.
 * `glow` (yalnız landing): neon parlama, diken dönüşümü ve süzülme. Panelde çizim durağan ve parlamasızdır.
 */
export function JamDino({ state, scale = 2, glow = false }: { state: DinoState; scale?: number; glow?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ids = { glow: `dino-glow-${uid}`, body: `dino-body-${uid}`, visor: `dino-visor-${uid}` };
  return (
    <svg
      className={glow ? `${styles.dino} ${styles.glow}` : styles.dino}
      data-state={state}
      width={WIDTH * scale}
      height={HEIGHT * scale}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <g className={styles.trail}>
        <rect x="0" y="13" width="4" height="1" />
        <rect x="1" y="16" width="5" height="1" />
        <rect x="0" y="19" width="6" height="1" />
      </g>
      <g className={styles.rig}>
        <g filter={glow ? `url(#${ids.glow})` : undefined}>
          <JamDinoArt ids={ids} animatedSpines={glow} />
        </g>
      </g>
    </svg>
  );
}
