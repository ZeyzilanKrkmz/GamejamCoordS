"use client";

import { useState } from "react";
import { weightedScore } from "@baun/contracts";
import { Button, Dialog, Field, StatusBadge } from "@/ui";
import { useRegisterUnsaved } from "@/features/event-shell/unsaved";
import { CANDIDATE_STATUS } from "./labels";
import type { Candidate, Criterion, DecideResult, DecisionAction } from "./types";
import styles from "./CandidateReview.module.css";


interface Props {
  candidate: Candidate;
  criteria: Criterion[];
  /** Kısa ömürlü imzalı URL'yi İSTEK ANINDA alır. URL state'e/log'a yazılmaz. */
  onOpenTranscript: () => Promise<{ url: string } | { error: true }>;
  onSaveScores: (scores: Record<string, number>, note: string) => Promise<{ ok: boolean; message?: string; correlationId?: string }>;
  onDecide: (action: DecisionAction, reason?: string) => Promise<DecideResult>;
}

/**
 * Aday değerlendirme paneli. Özel not yalnız bu adayın bağlamında tutulur. Kontenjan çakışması (409) sahte başarıya
 * çevrilmez; "yedek listeye alma" seçeneği sunulur. Sistem yöneticisi bu paneli görmez (sayfa seviyesinde).
 */
export function CandidateReview({ candidate, criteria, onOpenTranscript, onSaveScores, onDecide }: Props) {
  const [scores, setScores] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(candidate.myScores ?? {}).map(([k, v]) => [k, String(v)])));
  const [note, setNote] = useState(candidate.myNote ?? "");
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<DecisionAction | null>(null);
  const [reason, setReason] = useState("");
  const [quotaFull, setQuotaFull] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  useRegisterUnsaved(`review-${candidate.id}`, dirty);

  async function openTranscript() {
    setPending("transcript"); setMsg(null);
    const r = await onOpenTranscript().catch(() => ({ error: true as const }));
    setPending(null);
    if ("url" in r) window.open(r.url, "_blank", "noopener,noreferrer"); // kalıcılaştırılmaz
    else setMsg({ tone: "err", text: "Transkript şu anda açılamadı. Tekrar dene." });
  }

  // Sunucu ile aynı hesap; eksik veya aralık dışı puanda toplam gösterilmez.
  const weighted = criteria.every((c) => scores[c.id] !== undefined && scores[c.id] !== "")
    ? weightedScore(criteria.map(({ id, ...c }) => ({ key: id, ...c })), Object.fromEntries(criteria.map((c) => [c.id, Number(scores[c.id])])))
    : null;

  async function save() {
    if (pending) return;
    const e: Record<string, string> = {};
    for (const c of criteria) {
      const raw = scores[c.id];
      const n = Number(raw);
      if (raw === undefined || raw === "") e[c.id] = "Puan zorunludur.";
      else if (!Number.isInteger(n) || n < c.min || n > c.max) e[c.id] = `${c.min}–${c.max} arasında tam sayı bir puan gir.`;
    }
    setErrs(e);
    if (Object.keys(e).length) return;
    setPending("save"); setMsg(null);
    const r = await onSaveScores(Object.fromEntries(criteria.map((c) => [c.id, Number(scores[c.id])])), note).catch(() => ({ ok: false } as { ok: boolean; message?: string; correlationId?: string }));
    setPending(null);
    if (r.ok) setDirty(false);
    setMsg(r.ok ? { tone: "ok", text: "Puanlar kaydedildi." } : { tone: "err", text: r.message ?? `İşlem tamamlanmadı. Değişikliklerin kaydedilmiş sayılmıyor. Tekrar dene.${r.correlationId ? ` Sorun sürerse destek ekibine şu kodu ilet: ${r.correlationId}` : ""}` });
  }

  async function decide(action: DecisionAction) {
    if (pending) return;
    setPending("decide"); setQuotaFull(false);
    const r = await onDecide(action, reason.trim() || undefined).catch(() => ({ ok: false, kind: "error" } as DecideResult));
    setPending(null);
    if (r.ok) { setConfirm(null); setMsg({ tone: "ok", text: "Karar kaydedildi." }); }
    else if (r.kind === "quota_full") setQuotaFull(true);
    else setMsg({ tone: "err", text: r.message ?? `İşlem tamamlanmadı. Karar kaydedilmiş sayılmıyor. Tekrar dene.${r.correlationId ? ` Sorun sürerse destek ekibine şu kodu ilet: ${r.correlationId}` : ""}` });
  }

  const s = CANDIDATE_STATUS[candidate.status];
  const LABEL: Record<DecisionAction, string> = { primary: "Asil listeye al", waitlist: "Yedek listeye al", rejected: "Reddet" };

  return (
    <section className={styles.panel} aria-labelledby="rev-h">
      <h2 id="rev-h" className={styles.h2}>{candidate.name}</h2>
      <p className={styles.row}>
        <StatusBadge tone={s.tone}>{s.text}</StatusBadge>
        {candidate.previouslyRejected && <StatusBadge tone="warning">Önceki başvurusu reddedilmiş</StatusBadge>}
      </p>
      <div><Button onClick={() => void openTranscript()} loading={pending === "transcript"}>Transkripti aç</Button></div>

      <fieldset className={styles.fieldset}>
        <legend>Kriterler</legend>
        {criteria.map((c) => (
          <Field key={c.id} label={`${c.label} (ağırlık %${c.weight})`} required type="number" inputMode="numeric" step={1} min={c.min} max={c.max}
            help={`${c.min}–${c.max} arası.`} value={scores[c.id] ?? ""} error={errs[c.id]}
            onChange={(e) => { setScores({ ...scores, [c.id]: e.target.value }); setDirty(true); setMsg(null); }} />
        ))}
        <p className={styles.total}>Ağırlıklı toplam: <strong>{weighted === null ? "Tüm kriterleri puanla" : `${weighted} / 100`}</strong></p>
      </fieldset>
      <Field label="Özel not" multiline rows={3} help="Yalnız bu aday için; başka bağlamda gösterilmez." value={note} onChange={(e) => { setNote(e.target.value); setDirty(true); }} />
      {msg && <p className={msg.tone === "ok" ? styles.ok : styles.err} role={msg.tone === "ok" ? "status" : "alert"}>{msg.text}</p>}
      <div className={styles.row}>
        <Button onClick={() => void save()} loading={pending === "save"}>{pending === "save" ? "Kaydediliyor…" : "Puanları kaydet"}</Button>
      </div>

      <div className={styles.row} role="group" aria-label="Karar">
        {(["primary", "waitlist", "rejected"] as const).map((a) => (
          <Button key={a} variant={a === "rejected" ? "danger" : "secondary"} onClick={() => { setQuotaFull(false); setReason(""); setConfirm(a); }}>{LABEL[a]}</Button>
        ))}
      </div>

      <Dialog open={confirm !== null} onOpenChange={(o) => { if (!o) setConfirm(null); }} title={confirm ? LABEL[confirm] : ""}
        description={`${candidate.name} için bu kararı kaydediyorsun. Karar denetim kaydına yazılır.`}>
        {quotaFull && (
          <div className={styles.warn} role="alert">
            <p>Son kontenjan az önce doldu. Adayı yedek listeye alma seçeneğini değerlendirebilirsin.</p>
            <Button onClick={() => void decide("waitlist")} loading={pending === "decide"}>Yedek listeye al</Button>
          </div>
        )}
        <Field label="Gerekçe" multiline rows={3} help={confirm === "rejected" ? "Ret için gerekçe yazman önerilir." : "İsteğe bağlı."} value={reason} onChange={(e) => setReason(e.target.value)} />
        <div className={styles.row}>
          <Button onClick={() => setConfirm(null)}>Vazgeç</Button>
          {confirm && <Button variant={confirm === "rejected" ? "danger" : "primary"} loading={pending === "decide"} onClick={() => void decide(confirm)}>{pending === "decide" ? "Kaydediliyor…" : "Kararı kaydet"}</Button>}
        </div>
      </Dialog>
    </section>
  );
}
