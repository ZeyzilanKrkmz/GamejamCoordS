"use client";

import { useState } from "react";
import { Button, Dialog, Field } from "@/ui";
import { useCompanion } from "@/features/companion";
import { useMediaQuery } from "@/lib/use-media-query";
import { formatTrTime } from "@/lib/format-date";
import { QrScanner } from "./QrScanner";
import type { JoinOutcome, JoinSubmit } from "./types";
import styles from "./AttendanceJoinDialog.module.css";

type Phase =
  | { kind: "input" }
  | { kind: "verifying" }
  | { kind: "result"; outcome: Exclude<JoinOutcome, { kind: "unavailable" }> }
  | { kind: "error"; correlationId?: string };

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessionName: string;
  onSubmit: JoinSubmit;
  /** Yalnız sunucu `success`/`duplicate` döndükten sonra çağrılır. */
  onJoined?: (outcome: Extract<JoinOutcome, { kind: "success" | "duplicate" }>) => void;
}

/**
 * Yöntemler: kamera ile QR / kodu elle gir. İzin reddedilirse elle giriş otomatik öne çıkar.
 * İstemci QR'ı çözerek yetki kararı vermez; ham değer sunucuya gider. Hata sonrası girdi korunur.
 */
export function AttendanceJoinDialog({ open, onOpenChange, sessionName, onSubmit, onJoined }: Props) {
  const wide = useMediaQuery("(min-width: 768px)");
  const companion = useCompanion();
  const [mode, setMode] = useState<"camera" | "manual">("camera");
  const [code, setCode] = useState("");
  const [lastRaw, setLastRaw] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "input" });
  const [fieldError, setFieldError] = useState<string | null>(null);

  function reset() { setPhase({ kind: "input" }); setFieldError(null); }

  async function submit(raw: string) {
    if (phase.kind === "verifying") return; // tekrarlı gönderimi engelle
    setLastRaw(raw);
    setPhase({ kind: "verifying" });
    let outcome: JoinOutcome;
    try { outcome = await onSubmit(raw); } catch { outcome = { kind: "unavailable" }; }
    if (outcome.kind === "unavailable") { setPhase({ kind: "error", correlationId: outcome.correlationId }); return; }
    setPhase({ kind: "result", outcome });
    if (outcome.kind === "success" || outcome.kind === "duplicate") {
      if (outcome.kind === "success") companion.trigger("attendance_ok");
      onJoined?.(outcome);
    }
  }

  function handleOpenChange(o: boolean) {
    onOpenChange(o);
    if (!o) { setMode("camera"); setCode(""); setLastRaw(null); reset(); }
  }

  function submitManual(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) { setFieldError("Kodu yaz."); return; }
    setFieldError(null);
    void submit(code.trim());
  }

  const verifying = phase.kind === "verifying";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} variant={wide ? "dialog" : "drawer"}
      title="Yoklamaya katıl" description={`${sessionName} için yoklama açık.`}>
      <div aria-live="polite" className={styles.live}>
        {verifying && <p className={styles.status}><strong>Doğrulanıyor…</strong> Kodu sunucuda kontrol ediyoruz.</p>}
        {phase.kind === "error" && (
          <div className={styles.error} role="alert">
            <p><strong>Katılım doğrulanamadı</strong></p>
            <p>Kaydın başarıyla alınmış sayılmıyor. Bağlantını kontrol edip tekrar dene.</p>
            {phase.correlationId && <p>Sorun sürerse destek ekibine şu kodu ilet: <code>{phase.correlationId}</code></p>}
          </div>
        )}
        {phase.kind === "result" && <Result outcome={phase.outcome} />}
      </div>

      {phase.kind === "result" && (phase.outcome.kind === "success" || phase.outcome.kind === "duplicate") ? (
        <div className={styles.actions}><Button variant="primary" onClick={() => handleOpenChange(false)}>Kapat</Button></div>
      ) : (
        <>
          {phase.kind === "error" && lastRaw && (
            <div className={styles.actions}><Button variant="primary" onClick={() => void submit(lastRaw)}>Tekrar dene</Button></div>
          )}
          {phase.kind === "result" && (
            <div className={styles.actions}>
              <Button variant="primary" onClick={() => { setMode("camera"); reset(); }}>Yeniden tara</Button>
              <Button onClick={() => { setMode("manual"); reset(); }}>Kodu elle gir</Button>
            </div>
          )}
          {(phase.kind === "input" || phase.kind === "error") && (
            <>
              <div className={styles.modes} role="group" aria-label="Yöntem">
                <button type="button" className={styles.mode} aria-pressed={mode === "camera"} onClick={() => setMode("camera")}>Kamera ile QR tara</button>
                <button type="button" className={styles.mode} aria-pressed={mode === "manual"} onClick={() => setMode("manual")}>Kodu elle gir</button>
              </div>
              {mode === "camera" ? (
                <QrScanner onDetect={(raw) => void submit(raw)} onUnavailable={() => setMode("manual")} />
              ) : (
                <form onSubmit={submitManual} className={styles.form} noValidate>
                  <Field label="Yoklama kodu" required help="Eğitmenin ekranındaki geçici kodu yaz." autoFocus autoComplete="off"
                    value={code} onChange={(e) => setCode(e.target.value)} error={fieldError ?? undefined} />
                  <Button type="submit" variant="primary" loading={verifying}>{verifying ? "Doğrulanıyor…" : "Gönder"}</Button>
                </form>
              )}
            </>
          )}
        </>
      )}
    </Dialog>
  );
}

function Result({ outcome }: { outcome: Exclude<JoinOutcome, { kind: "unavailable" }> }) {
  switch (outcome.kind) {
    case "success":
      return <div className={styles.ok} role="status"><p><strong>Katılımın alındı</strong></p><p>{formatTrTime(outcome.at)} itibarıyla bu oturumda varsın.</p></div>;
    case "duplicate":
      return <div className={styles.ok} role="status"><p><strong>Katılımın zaten alınmış</strong></p><p>İlk kayıt saati: {formatTrTime(outcome.firstAt)}.</p></div>;
    case "expired":
      return <div className={styles.error} role="alert"><p><strong>Kodun süresi doldu</strong></p><p>Eğitmenin ekranındaki güncel kodu yeniden tara.</p></div>;
    case "wrong_session":
      return <div className={styles.error} role="alert"><p><strong>Bu kod başka bir oturuma ait</strong></p><p>Bulunduğun etkinliğin aktif yoklama kodunu kullan.</p></div>;
    case "closed":
      return <div className={styles.error} role="alert"><p><strong>Yoklama kapalı</strong></p><p>Bu oturum için artık katılım alınmıyor. Eğitmenine danış.</p></div>;
    case "overridden":
      return <div className={styles.error} role="alert"><p><strong>Durumunu eğitmen belirledi</strong></p><p>Bu oturum için kayıt eklenmedi. Hatalıysa eğitmenine başvur.</p></div>;
    case "rate_limited":
      return <div className={styles.error} role="alert"><p><strong>Çok fazla deneme</strong></p><p>Biraz bekleyip tekrar dene.</p></div>;
    case "invalid":
      return <div className={styles.error} role="alert"><p><strong>Kod tanınmadı</strong></p><p>Kodu kontrol edip tekrar dene.</p></div>;
  }
}
