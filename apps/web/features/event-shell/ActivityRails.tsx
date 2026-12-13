import type { CSSProperties } from "react";
import styles from "./ActivityRails.module.css";

const CELL_COUNT = 310;

type CellStyle = CSSProperties & {
  "--cell-delay": string;
  "--cell-duration": string;
  "--cell-row": number;
  "--cell-row-narrow": number;
};

function cells(sideOffset: number) {
  return Array.from({ length: CELL_COUNT }, (_, index) => {
    // Sabit asal çarpanlar SSR çıktısını kararlı, ritmi ise görsel olarak rastlantısal tutar.
    const seed = (index * 37 + sideOffset * 19) % 97;
    const isEmpty = seed % 9 === 0;
    const style: CellStyle = {
      "--cell-delay": `${-((seed * 0.17) % 5.6).toFixed(2)}s`,
      "--cell-duration": `${(2.4 + (seed % 13) * 0.19).toFixed(2)}s`,
      "--cell-row": Math.floor(index / 5),
      "--cell-row-narrow": Math.floor(index / 2),
    };

    return <span key={index} className={isEmpty ? `${styles.cell} ${styles.empty}` : styles.cell} style={style} />;
  });
}

/** Dekoratiftir; gerçek katkı verisi olan ActivityGrid ile karıştırılmaz. */
export function ActivityRails({ ignite = false }: { ignite?: boolean }) {
  return (
    <div className={ignite ? `${styles.rails} ${styles.ignite}` : styles.rails} aria-hidden="true">
      <div className={`${styles.rail} ${styles.left}`}>{cells(1)}</div>
      <div className={`${styles.rail} ${styles.right}`}>{cells(2)}</div>
    </div>
  );
}
