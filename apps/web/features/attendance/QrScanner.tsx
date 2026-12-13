"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/ui";
import styles from "./QrScanner.module.css";

type Phase = "idle" | "starting" | "scanning" | "denied" | "unsupported";

interface Props {
  /** Ham QR değeri. Karar vermez; çağıran sunucuya gönderir. */
  onDetect: (raw: string) => void;
  /** Kamera açılamadı (izin yok / desteklenmiyor): çağıran elle girişi öne çıkarır. */
  onUnavailable: () => void;
}

/**
 * Kamera ile QR okuma. İzin istenmeden ÖNCE neden gerektiği yazılır. Akış diyalog kapanınca/bileşen
 * kaldırılınca durur. Görüntü yalnız yerelde çözümlenir; kaydedilmez veya gönderilmez.
 */
export function QrScanner({ onDetect, onUnavailable }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const aliveRef = useRef(true);
  const [phase, setPhase] = useState<Phase>("idle");

  const stop = useCallback(() => {
    if (timerRef.current !== null) { clearInterval(timerRef.current); timerRef.current = null; }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => { aliveRef.current = true; return () => { aliveRef.current = false; stop(); }; }, [stop]);

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) { setPhase("unsupported"); onUnavailable(); return; }
    setPhase("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      if (!aliveRef.current) { stream.getTracks().forEach((t) => t.stop()); return; }
      streamRef.current = stream;
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      setPhase("scanning");

      const { default: jsQR } = await import("jsqr");
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      timerRef.current = window.setInterval(() => {
        if (video.videoWidth === 0) return;
        const scale = Math.min(1, 480 / video.videoWidth);
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
        if (code?.data) { stop(); onDetect(code.data); }
      }, 150);
    } catch {
      stop();
      if (!aliveRef.current) return;
      setPhase("denied");
      onUnavailable();
    }
  }

  return (
    <div className={styles.wrap}>
      {(phase === "idle" || phase === "denied" || phase === "unsupported") && (
        <>
          <p className={styles.why}>
            Kamerayı yalnızca yoklama QR kodunu okumak için kullanıyoruz. Görüntü kaydedilmez ve gönderilmez.
          </p>
          {phase === "denied" && <p className={styles.warn} role="status">Kamera açılamadı. Kodu elle girebilirsin.</p>}
          {phase === "unsupported" && <p className={styles.warn} role="status">Bu tarayıcıda kamera kullanılamıyor. Kodu elle girebilirsin.</p>}
          <Button variant="primary" onClick={start}>{phase === "idle" ? "Kamerayı aç" : "Tekrar dene"}</Button>
        </>
      )}
      <div className={styles.frame} hidden={phase !== "starting" && phase !== "scanning"}>
        <video ref={videoRef} className={styles.video} playsInline muted aria-label="Kamera görüntüsü" />
      </div>
      {phase === "starting" && <p role="status" className={styles.status}>Kamera açılıyor…</p>}
      {phase === "scanning" && <p role="status" className={styles.status}>QR kodu çerçeveye getir. Okununca otomatik gönderilir.</p>}
    </div>
  );
}
