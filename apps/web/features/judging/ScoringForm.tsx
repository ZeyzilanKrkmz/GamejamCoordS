"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Dialog, Field, StatusBadge } from "@/ui";
import { useRegisterUnsaved } from "@/features/event-shell/unsaved";
import { formatTrDateTime } from "@/lib/format-date";
import type { DraftResult, PreviewResult, ScoreSheet, SubmitScoreResult } from "./types";
import styles from "./ScoringForm.module.css";

interface Props {
  sheet: ScoreSheet;
  onSaveDraft: (scores: Record<string, number>, comment: string) => Promise<DraftResult>;
  onSubmit: (scores: Record<string, number>, comment: string) => Promise<SubmitScoreResult>;
  onPreview: () => Promise<PreviewResult>;
}

const msgErr = (id?: string) => `İşlem tamamlanmadı. Değişikliklerin kaydedilmiş sayılmıyor. Tekrar dene.${id ? ` Sorun sürerse destek ekibine şu kodu ilet: ${id}` : ""}`;

/**
 * Puan formu. Taslak ≠ teslim (görsel + metin). Teslim: özet + açık onay, sunucu onayı olmadan başarı yok (iyimser güncelleme yok).
 * Teslim edilmiş sayfa salt okunurdur. Form, iframe odağından bağımsız klavye erişimine sahiptir (iframe ayrı bölüm).
 */
export function ScoringForm({ sheet, onSaveDraft, onSubmit, onPreview }: Props) {
  const [scores, setScores] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(sheet.scores).map(([k, v]) => [k, String(v)])));
  const [comment, setComment] = useState(sheet.comment ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [pending, setPending] = useState<null | "draft" | "submit" | "preview">(null);
  const [confirm, setConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(sheet.status === "submitted");
  const [dirty, setDirty] = useState(false);
  const [frame, setFrame] = useState<string | null>(null);
  const summary = useRef<HTMLDivElement>(null);
  useRegisterUnsaved(`score-${sheet.assignmentId}`, dirty && !submitted);
  useEffect(() => { if (Object.keys(errors).length) summary.current?.focus(); }, [errors]);

  const readOnly = submitted;
  const filled = sheet.criteria.every((c) => scores[c.id] !== undefined && scores[c.id] !== "");
  const total = filled ? sheet.criteria.reduce((s, c) => s + Number(scores[c.id]) * c.weight, 0) : null;
  const totalWeight = sheet.criteria.reduce((s, c) => s + c.weight, 0);

  function numeric(): Record<string, number> {
    return Object.fromEntries(sheet.criteria.filter((c) => scores[c.id] !== undefined && scores[c.id] !== "").map((c) => [c.id, Number(scores[c.id])]));
  }
  function validate() {
    const e: Record<string, string> = {};
    for (const c of sheet.criteria) {
      const raw = scores[c.id];
      const n = Number(raw);
      if (raw === undefined || raw === "") e[c.id] = "Puan zorunludur.";
      else if (Number.isNaN(n) || n < c.min || n > c.max) e[c.id] = `${c.min}–${c.max} arasında bir puan gir.`;
    }
    return e;
  }
  function change(id: string, v: string) { setScores((s) => ({ ...s, [id]: v })); setDirty(true); setMsg(null); }

  async function draft() {
    if (pending) return;
    setPending("draft"); setMsg(null);
    const r = await onSaveDraft(numeric(), comment).catch(() => ({ ok: false } as DraftResult));
    setPending(null);
    if (r.ok) { setDirty(false); setMsg({ tone: "ok", text: "Taslak kaydedildi." }); }
    else setMsg({ tone: "err", text: msgErr(r.correlationId) });
  }
  function review() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length === 0) setConfirm(true);
  }
  async function submit() {
    if (pending) return;
    setPending("submit");
    const r = await onSubmit(numeric(), comment).catch(() => ({ ok: false, kind: "error" } as SubmitScoreResult));
    setPending(null);
    if (r.ok) { setConfirm(false); setSubmitted(true); setDirty(false); setMsg({ tone: "ok", text: "Puanın teslim edildi." }); return; }
    setConfirm(false);
    if (r.kind === "validation") setErrors(r.fieldErrors);
    else if (r.kind === "locked") setMsg({ tone: "err", text: "Puanlama süresi sona erdi. Girdiğin puanlar taslak olarak korunuyor ancak teslim edilmedi." });
    else if (r.kind === "forbidden") setMsg({ tone: "err", text: "Bu oyun için puanlama yetkin yok. Atamalarına dönebilirsin." });
    else setMsg({ tone: "err", text: msgErr(r.correlationId) });
  }
  async function preview() {
    if (pending) return;
    setPending("preview"); setMsg(null);
    const r = await onPreview().catch(() => ({ error: true } as PreviewResult));
    setPending(null);
    if ("error" in r) { setMsg({ tone: "err", text: "Ön izleme şu anda açılamadı. Tekrar dene." }); return; }
    try { if (new URL(r.url, window.location.href).origin === window.location.origin) { setMsg({ tone: "err", text: "Ön izleme güvenlik nedeniyle açılmadı (ayrı alan adı gerekir)." }); return; } }
    catch { setMsg({ tone: "err", text: "Ön izleme adresi geçersiz." }); return; }
    setFrame(r.url);
  }

  const entries = Object.entries(errors);
  const label = (id: string) => sheet.criteria.find((c) => c.id === id)?.label ?? id;

  return (
    <div className={styles.page}>
      <p className={styles.status}>
        <StatusBadge tone={readOnly ? "success" : "warning"}>{readOnly ? "Teslim edildi" : "Taslak"}</StatusBadge>
        <span className={styles.muted}>{readOnly ? (sheet.submittedAt ? `${formatTrDateTime(sheet.submittedAt)} tarihinde teslim edildi. Teslim edilen puanlar değiştirilemez.` : "Teslim edilen puanlar değiştirilemez.") : "Taslak puanlar jüri teslimine sayılmaz."}</span>
      </p>

      <section aria-labelledby="sc-game">
        <h2 id="sc-game" className={styles.h2}>{sheet.gameTitle}</h2>
        {sheet.previewAvailable && (
          <>
            {!frame && <Button onClick={() => void preview()} loading={pending === "preview"}>{pending === "preview" ? "Açılıyor…" : "Oyunu ön izle"}</Button>}
            {frame && (
              <>
                <iframe title={`${sheet.gameTitle} ön izlemesi`} src={frame} className={styles.frame} loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-pointer-lock" />
                <Button variant="tertiary" onClick={() => setFrame(null)}>Ön izlemeyi kapat</Button>
              </>
            )}
          </>
        )}
      </section>

      <form noValidate className={styles.form} onSubmit={(e) => { e.preventDefault(); if (!readOnly) review(); }}>
        {entries.length > 0 && (
          <div ref={summary} tabIndex={-1} role="alert" className={styles.summary}>
            <p><strong>Düzeltmen gereken kriterler var:</strong></p>
            <ul>{entries.map(([id, t]) => <li key={id}><a href={`#crit-${id}`}>{label(id)}: {t}</a></li>)}</ul>
          </div>
        )}
        <fieldset className={styles.fieldset} disabled={readOnly}>
          <legend>Kriterler</legend>
          {sheet.criteria.map((c) => (
            <div key={c.id} id={`crit-${c.id}`}>
              <Field label={`${c.label} (ağırlık ${c.weight})`} required type="number" inputMode="decimal" min={c.min} max={c.max}
                help={`${c.description ? c.description + " " : ""}${c.min}–${c.max} arası.`} value={scores[c.id] ?? ""} error={errors[c.id]}
                onChange={(e) => change(c.id, e.target.value)} />
            </div>
          ))}
          <p className={styles.total}>Ağırlıklı toplam: <strong>{total === null ? "Tüm kriterleri puanla" : `${total.toFixed(2)} / ${(sheet.criteria.reduce((s, c) => s + c.max * c.weight, 0)).toFixed(2)}`}</strong>
            <span className={styles.muted}> · toplam ağırlık {totalWeight}</span></p>
        </fieldset>
        <Field label="Yorum" multiline rows={4} disabled={readOnly} help="Yalnız organizatörlerin göreceği gerekçe. İsteğe bağlı." value={comment}
          onChange={(e) => { setComment(e.target.value); setDirty(true); setMsg(null); }} />

        {msg && <p className={msg.tone === "ok" ? styles.ok : styles.err} role={msg.tone === "ok" ? "status" : "alert"}>{msg.text}</p>}
        {!readOnly && (
          <div className={styles.actions}>
            <Button onClick={() => void draft()} loading={pending === "draft"}>{pending === "draft" ? "Kaydediliyor…" : "Taslağı kaydet"}</Button>
            <Button type="submit" variant="primary">Puanı gözden geçir ve teslim et</Button>
          </div>
        )}
      </form>

      <Dialog open={confirm} onOpenChange={(o) => { if (!o && pending !== "submit") setConfirm(false); }} title="Puanını teslim et"
        description="Teslim ettikten sonra bu oyun için puanını değiştiremezsin.">
        <ul className={styles.sumList}>
          {sheet.criteria.map((c) => <li key={c.id}>{c.label}: <strong>{scores[c.id]}</strong> <span className={styles.muted}>(ağırlık {c.weight})</span></li>)}
        </ul>
        <p>Ağırlıklı toplam: <strong>{total?.toFixed(2)}</strong></p>
        <div className={styles.actions}>
          <Button onClick={() => setConfirm(false)} disabled={pending === "submit"}>Vazgeç</Button>
          <Button variant="primary" loading={pending === "submit"} onClick={() => void submit()}>{pending === "submit" ? "Teslim ediliyor…" : "Puanı teslim et"}</Button>
        </div>
      </Dialog>
    </div>
  );
}
