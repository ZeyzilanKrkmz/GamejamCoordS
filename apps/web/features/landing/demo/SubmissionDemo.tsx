"use client";

import { useEffect, useState } from "react";
import { TerminalButton } from "@/ui";
import styles from "./Demo.module.css";

type Stage = "idle" | "uploading" | "scanning" | "clean" | "rejected" | "final";

const TEXT: Record<Stage, string> = {
  idle: "Bir örnek dosya seç. Hiçbir dosya gerçekten yüklenmez.",
  uploading: "Dosya yükleniyor…",
  scanning: "Güvenlik taraması sürüyor",
  clean: "Dosya güvenlik kontrolünden geçti. Ön izlemeye hazır.",
  rejected: "Dosya kabul edilmedi. ZIP içinde desteklenmeyen bir dosya türü bulundu. İzin verilen türleri kontrol edip yeni sürüm yükle.",
  final: "Jüri için kesinleştirildi.",
};
const PIPELINE = ["Yükleme", "ClamAV taraması", "Ön izleme", "Final"];
const REACHED: Record<Stage, number> = { idle: -1, uploading: 0, scanning: 1, clean: 2, rejected: 1, final: 3 };

export function SubmissionDemo() {
  const [stage, setStage] = useState<Stage>("idle");
  const [infected, setInfected] = useState(false);
  const busy = stage === "uploading" || stage === "scanning";

  useEffect(() => {
    if (stage !== "uploading" && stage !== "scanning") return;
    const next: Stage = stage === "uploading" ? "scanning" : infected ? "rejected" : "clean";
    const id = window.setTimeout(() => setStage(next), stage === "uploading" ? 900 : 1600);
    return () => window.clearTimeout(id);
  }, [stage, infected]);

  const upload = (bad: boolean) => {
    setInfected(bad);
    setStage("uploading");
  };

  return (
    <div className={styles.box}>
      <h3 className={styles.h3}>Güvenli teslimat hattı</h3>
      <ol className={styles.steps}>
        {PIPELINE.map((label, i) => (
          <li key={label} aria-current={i === REACHED[stage] ? "step" : undefined} data-done={i < REACHED[stage] || undefined}>{label}</li>
        ))}
      </ol>
      <p role="status" data-tone={stage === "rejected" ? "danger" : undefined}>{TEXT[stage]}</p>
      <div className={styles.actions}>
        <TerminalButton disabled={busy} onClick={() => upload(false)}>Örnek temiz ZIP</TerminalButton>
        <TerminalButton disabled={busy} onClick={() => upload(true)}>Örnek sorunlu ZIP</TerminalButton>
        {stage === "clean" && <TerminalButton onClick={() => setStage("final")}>Final yap</TerminalButton>}
      </div>
      <p className={styles.muted}>Tarama bitmeden teslim alınmış sayılmaz; her yükleme yeni ve değişmez bir sürümdür.</p>
    </div>
  );
}
