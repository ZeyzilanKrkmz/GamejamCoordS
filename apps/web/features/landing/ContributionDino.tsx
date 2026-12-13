import styles from "./ContributionDino.module.css";

/**
 * Karakterin katkı grafiği görünümü (26x24 hücre). Harita JamDinoArt yollarından üretildi:
 * o kontur, b gövde, a devre ve diken, v vizör, w parıltı.
 */
const MAP = [
  "..........................",
  ".............ooooooooo....",
  ".............oaaaaaaaoo...",
  "............aabbaaaaaaa...",
  "...........aaoooovwwvvo...",
  "............ooooovvvvvo...",
  "............aabbooooooo...",
  "...........aaabbaaaaaoo...",
  "............obbooooooo....",
  "..oo......aaobbbbbb.......",
  "..oo.....aaoobboooo.......",
  "..oo...aa.oaabbo..........",
  "..ob..a..oaobbbo..........",
  "..obo..oooabbbbo..........",
  "...booooaabbbbbbbo........",
  "...obooobbbbbbbo.o........",
  "....bbbbbbbbbbbo..........",
  ".....bbbbbbbbbbo..........",
  ".......bbbbbbbo...........",
  ".........bo..o............",
  ".........o...o............",
  ".........o...o............",
  ".........o...boo..........",
  ".........boo..............",
];

const CELLS = MAP.flatMap((row, y) => [...row].map((kind, x) => ({ kind, x, y }))).filter((c) => c.kind !== ".");

/** Sunucu ve istemcide aynı sonucu veren sözde rastgele sayı (hydration uyuşmazlığı olmaz). */
const hash = (x: number, y: number, salt: number) => (((x + 1) * 73856093) ^ ((y + 1) * 19349663) ^ (salt * 83492791)) >>> 0;

export function ContributionDino() {
  return (
    <svg className={styles.dino} viewBox="0 0 26 24" aria-hidden="true" focusable="false">
      {CELLS.map(({ kind, x, y }) => (
        <rect
          key={`${x}-${y}`} x={x + 0.08} y={y + 0.08} width={0.84} height={0.84} rx={0.2}
          className={`${styles[kind]} ${styles[`level${hash(x, y, 1) % 4}`]} ${styles[`pace${hash(x, y, 2) % 7}`]}`}
        />
      ))}
    </svg>
  );
}
