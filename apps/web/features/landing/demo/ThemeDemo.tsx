"use client";

import { useState } from "react";
import { SAMPLE_THEME } from "./demo-data";
import { TerminalButton } from "@/ui";
import styles from "./Demo.module.css";

/** Gerçek tema bu bileşene hiç gelmez; gösterilen metin uydurma bir örnektir. */
export function ThemeDemo() {
  const [preview, setPreview] = useState(false);

  return (
    <div className={styles.split}>
      <div className={styles.box}>
        <h3 className={styles.h3}>Kilit nasıl çalışır?</h3>
        <ul className={styles.plain}>
          <li>Açıklanma zamanını sunucu saati belirler, cihaz saati değil.</li>
          <li>Tema metni o ana kadar sayfaya hiç gönderilmez.</li>
          <li>Geri sayım yalnız bilgilendirir, kilidi açmaz.</li>
        </ul>
        <TerminalButton aria-pressed={preview} onClick={() => setPreview(!preview)}>
          {preview ? "Kilitli görünüme dön" : "Açıklanma sonrasını önizle"}
        </TerminalButton>
      </div>
      <div className={styles.box} role="status">
        {preview ? (
          <>
            <p className={styles.tag}>ÖRNEK: gerçek tema değildir</p>
            <p className={styles.big}>{SAMPLE_THEME.text}</p>
            <ul className={styles.plain}>{SAMPLE_THEME.constraints.map((c) => <li key={c}>{c}</li>)}</ul>
          </>
        ) : (
          <>
            <p className={styles.tag}>Kilitli</p>
            <p className={styles.big} aria-hidden="true">##########</p>
            <p className={styles.muted}>Tema ve kısıtlar açıklanma zamanında görünür.</p>
          </>
        )}
      </div>
    </div>
  );
}
