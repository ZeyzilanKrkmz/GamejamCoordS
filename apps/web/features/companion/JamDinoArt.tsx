import styles from "./JamDino.module.css";

/** Proje sahibinin verdiği siber dinozor çizimi (26x24). `ids`: sayfada birden çok kopya için benzersiz tanımlar. */
export function JamDinoArt({ ids, animatedSpines }: { ids: { glow: string; body: string; visor: string }; animatedSpines: boolean }) {
  return (
    <>
      <defs>
        <filter id={ids.glow} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="0.6" className={styles.glowNear} />
          <feDropShadow dx="0" dy="0" stdDeviation="1.2" className={styles.glowFar} />
        </filter>
        <linearGradient id={ids.body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" className={styles.bodyFrom} />
          <stop offset="60%" className={styles.bodyMid} />
          <stop offset="100%" className={styles.bodyTo} />
        </linearGradient>
        <linearGradient id={ids.visor} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" className={styles.pinkStop} />
          <stop offset="50%" className={styles.violetStop} />
          <stop offset="100%" className={styles.lightStop} />
        </linearGradient>
      </defs>

      {/* Dış neon kontur ve gövde dolgusu */}
      <path className={styles.violet} d="M13 1 h9 v1 h1 v6 h-1 v1 h-5 v1 h2 v1 h-3 v3 h2 v2 h-1 v-1 h-1 v3 h-1 v1 h-1 v3 h2 v1 h-3 v-4 h-2 v1 h-1 v3 h2 v1 h-3 v-5 h-2 v-1 h-2 v-1 h-1 v-1 h-1 v-2 h-1 v-5 h2 v4 h1 v1 h2 v-1 h2 v-1 h1 v-1 h1 v-1 h1 v-6 h1 z" />
      <path fill={`url(#${ids.body})`} d="M14 2 h7 v1 h1 v4 h-6 v1 h-1 v1 h4 v1 h-4 v4 h2 v1 h-2 v3 h-1 v1 h-1 v3 h1 v1 h-1 v-4 h-3 v1 h-1 v3 h1 v1 h-1 v-5 h-2 v-1 h-2 v-1 h-1 v-2 h-1 v-3 h1 v3 h1 v1 h3 v-1 h2 v-1 h1 v-1 h1 v-1 h1 v-6 h1 z" />

      {/* Devre izleri ve ışık vurguları */}
      <g className={styles.circuit}>
        <rect x="14" y="2" width="7" height="1" />
        <rect x="13" y="3" width="1" height="5" />
        <rect x="11" y="11" width="2" height="1" />
        <rect x="10" y="12" width="1" height="2" />
        <rect x="8" y="14" width="2" height="1" />
        <rect x="16" y="7" width="5" height="1" />
      </g>

      {/* VR gözlük */}
      <rect x="13" y="4" width="3" height="1" className={styles.strapDark} />
      <rect x="13" y="5" width="3" height="1" className={styles.strapLight} />
      <rect x="16" y="3" width="7" height="4" className={styles.frame} />
      <rect x="16" y="3" width="7" height="1" className={styles.light} />
      <rect x="16" y="6" width="7" height="1" className={styles.violet} />
      <g className={styles.lens}>
        <rect x="17" y="4" width="5" height="2" fill={`url(#${ids.visor})`} />
        <rect x="18" y="4" width="2" height="1" className={styles.glint} />
      </g>

      {/* Sırt dikenleri: A sivri, B testere, C plazma kristali */}
      <g className={`${styles.light} ${styles.spineA}`}>
        <rect x="12" y="3" width="1" height="2" />
        <rect x="11" y="4" width="1" height="1" />
        <rect x="12" y="6" width="1" height="2" />
        <rect x="11" y="7" width="1" height="1" />
        <rect x="10" y="9" width="2" height="1" />
        <rect x="9" y="10" width="2" height="1" />
        <rect x="7" y="11" width="2" height="1" />
        <rect x="6" y="12" width="1" height="1" />
      </g>
      {animatedSpines && (
        <>
          <g className={styles.spineB}>
            <g className={styles.pink}>
              <rect x="11" y="3" width="2" height="1" />
              <rect x="11" y="6" width="2" height="1" />
              <rect x="9" y="9" width="2" height="1" />
              <rect x="6" y="11" width="2" height="1" />
            </g>
            <g className={styles.light}>
              <rect x="10" y="3" width="1" height="1" />
              <rect x="10" y="5" width="1" height="1" />
              <rect x="8" y="8" width="1" height="1" />
              <rect x="5" y="10" width="1" height="1" />
            </g>
          </g>
          <g className={styles.spineC}>
            <g className={styles.violet}>
              <rect x="10" y="3" width="2" height="2" />
              <rect x="10" y="6" width="2" height="2" />
              <rect x="8" y="9" width="2" height="2" />
              <rect x="5" y="11" width="2" height="2" />
            </g>
            <rect x="11" y="4" width="1" height="1" className={styles.glint} />
            <rect x="10" y="6" width="1" height="1" className={styles.light} />
            <rect x="9" y="9" width="1" height="1" className={styles.glint} />
            <rect x="6" y="11" width="1" height="1" className={styles.light} />
          </g>
        </>
      )}
    </>
  );
}
