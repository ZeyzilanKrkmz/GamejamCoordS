"use client";

import { useState } from "react";
import { Button, CriticalDate, StateMessage, StatusBadge } from "@/ui";
import type { BadgeTone } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import type { ApplicantStatus, ApplicationStage, ConfirmResult } from "./types";
import styles from "./ApplicantStatusView.module.css";

const STEPS: Array<{ stage: ApplicationStage; label: string }> = [
  { stage: "submitted", label: "Başvurun alındı" },
  { stage: "scanning", label: "Transkriptin güvenlik kontrolünde" },
  { stage: "in_review", label: "Başvurun değerlendiriliyor" },
  { stage: "decided", label: "Karar" },
];
const ORDER: ApplicationStage[] = ["draft", "submitted", "scanning", "in_review", "decided"];

const DECISION: Record<NonNullable<ApplicantStatus["decision"]>["kind"], { title: string; tone: BadgeTone; badge: string }> = {
  primary: { title: "Asil listeden kabul edildin.", tone: "success", badge: "Asil" },
  waitlist: { title: "Yedek listedesin.", tone: "warning", badge: "Yedek" },
  rejected: { title: "Bu etkinlik için başvurun kabul edilmedi.", tone: "danger", badge: "Ret" },
  declined: { title: "Katılımdan vazgeçtin.", tone: "neutral", badge: "Vazgeçildi" },
};

/**
 * Zaman çizgisi + karar. Kabul e-postası gecikse bile panel kararı korur (e-posta kararın kaynağı değil).
 * Kabul onayı sunucu sonucuyla kesinleşir; iyimser güncelleme yok.
 */
export function ApplicantStatusView({ status, onConfirm }: { status: ApplicantStatus; onConfirm?: () => Promise<ConfirmResult> }) {
  const current = ORDER.indexOf(status.stage);
  const d = status.decision;
  const [pending, setPending] = useState(false);
  const [confirmed, setConfirmed] = useState(d?.confirmed === true);
  const [err, setErr] = useState<string | null>(null);

  async function confirm() {
    if (!onConfirm || pending) return;
    setPending(true); setErr(null);
    let r: ConfirmResult;
    try { r = await onConfirm(); } catch { r = { ok: false, kind: "error" }; }
    setPending(false);
    if (r.ok) setConfirmed(true);
    else if (r.kind === "expired") setErr("Onay süresi sona erdi. Katılımın onaylanmadı.");
    else setErr(`İşlem tamamlanmadı. Onayın kaydedilmiş sayılmıyor. Tekrar dene.${r.correlationId ? ` Sorun sürerse destek ekibine şu kodu ilet: ${r.correlationId}` : ""}`);
  }

  return (
    <div className={styles.page}>
      {status.stage === "draft" ? (
        <StateMessage kind="empty" title="Henüz başvuru göndermedin.">Başvurun taslak olarak duruyor. Başvurum sekmesinden devam edebilirsin.</StateMessage>
      ) : (
        <ol className={styles.timeline} aria-label="Başvuru durumu">
          {STEPS.map((s) => {
            const idx = ORDER.indexOf(s.stage);
            const state = idx < current ? "done" : idx === current ? "current" : "pending";
            return (
              <li key={s.stage} className={styles.step} data-state={state} aria-current={state === "current" ? "step" : undefined}>
                <span className={styles.dot} aria-hidden="true" />
                <div>
                  <p className={styles.stepTitle}>{s.label}</p>
                  <p className={styles.muted}>{state === "done" ? "Tamamlandı" : state === "current" ? "Şu anki adım" : "Bekliyor"}
                    {s.stage === "submitted" && status.submittedAt && ` · ${formatTrDateTime(status.submittedAt)}`}</p>
                  {s.stage === "scanning" && status.transcript === "rejected" && (
                    <p className={styles.err}>Dosya kabul edilmedi. Başvurum sekmesinden yeni bir transkript yükleyebilirsin.</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {status.editableUntil && status.stage !== "decided" && status.stage !== "draft" && (
        <p className={styles.muted}>{formatTrDateTime(status.editableUntil)} tarihine kadar güncelleyebilirsin.</p>
      )}

      {d && (
        <section className={styles.card} aria-labelledby="decision-h">
          <h2 id="decision-h" className={styles.h2}>Karar</h2>
          <p><StatusBadge tone={DECISION[d.kind].tone}>{DECISION[d.kind].badge}</StatusBadge></p>
          <p className={styles.strong}>{DECISION[d.kind].title}</p>
          {d.emailDelayed && <p className={styles.muted}>Karar kaydedildi. Bildirim e-postası yeniden gönderilmeyi bekliyor.</p>}
          {d.kind === "rejected" && d.nextEventNote && <p>{d.nextEventNote}</p>}
          {(d.kind === "primary" || d.kind === "waitlist") && d.confirmBy && !confirmed && (
            <p>Katılımını {formatTrDateTime(d.confirmBy)} tarihine kadar onayla.</p>
          )}
          {(d.kind === "primary" || d.kind === "waitlist") && (confirmed
            ? <p className={styles.ok} role="status">Katılımın onaylandı.</p>
            : onConfirm && <Button variant="primary" loading={pending} onClick={() => void confirm()}>{pending ? "Onaylanıyor…" : "Katılımımı onayla"}</Button>)}
          {err && <p className={styles.err} role="alert">{err}</p>}
          {d.kind === "primary" && !confirmed && !onConfirm && <p>Katılımını kabul e-postandaki bağlantıdan onayla.</p>}
          {d.confirmBy && <CriticalDate label="Onay son tarihi" at={d.confirmBy} />}
        </section>
      )}
    </div>
  );
}
