/**
 * JamDino: projeye ÖZGÜN piksel karakter (sırtında plakalar olan, boyun bantlı küçük yeşil dinozor).
 * Chrome çevrimdışı dinozorunun silueti/oranı/karesi kullanılmaz. 30×18 ızgara, tam sayı ölçek.
 * Karakterler: g gövde · l açık kenar · d gölge · p sırt plakası · b boyun bandı
 *              r yanak · w göz parlaması · e göz · . boş
 */
export const SPRITE_W = 30;
export const SPRITE_H = 18;

const BODY = [
  "......................llll....",
  ".....................lgggglll.",
  ".........p..p..p....lggggggggl",
  "........pp.pp.pp...lgggggggegl",
  ".......lgggggggglllggggggggggl",
  "......lgggggggggggggggbbbggggl",
  ".....lggggggggggggggggbbbgrggl",
  "...llggggggggggggggggggggggddl",
  ".llgggggggggggggggggggggggdddl",
  "lggggggggggggggggggggggdddd...",
  ".lllggggggggggggggggggddddd....",
  "....lllllllllllllllllldddd......",
  "........ddddddddddddddd.........",
];
const LEGS_A = [
  "........lggg....lggg............",
  "........lggg....lggg............",
  "........lldd....lldd............",
  ".........ll......ll.............",
  "..............................",
];
const LEGS_B = [
  ".........lggg..lggg.............",
  ".........lggg..lggg.............",
  ".........lldd..lldd.............",
  "..........ll....ll..............",
  "..............................",
];

export type PixelRun = { x: number; y: number; w: number; c: string };

function runs(rows: string[], yOffset: number): PixelRun[] {
  const out: PixelRun[] = [];
  rows.forEach((raw, i) => {
    const row = raw.padEnd(SPRITE_W, ".").slice(0, SPRITE_W);
    let x = 0;
    while (x < SPRITE_W) {
      const c = row[x];
      if (c === ".") { x++; continue; }
      let w = 1;
      while (x + w < SPRITE_W && row[x + w] === c) w++;
      out.push({ x, y: yOffset + i, w, c });
      x += w;
    }
  });
  return out;
}

export const BODY_RUNS = runs(BODY, 0);
export const LEGS_A_RUNS = runs(LEGS_A, BODY.length);
export const LEGS_B_RUNS = runs(LEGS_B, BODY.length);
/** Göz kapanması: açık göz 'e' yerine gövde pikseli. */
export const EYE = { x: 27, y: 3 };
