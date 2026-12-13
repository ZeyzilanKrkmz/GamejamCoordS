"use client";

import { useRef, useState } from "react";
import { Button, CriticalDate, Dialog, FileUpload, StateMessage, StatusBadge } from "@/ui";
import type { FileUploadState } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import { VERSION_LABEL } from "./labels";
import type { FinalizeResult, PreviewResult, SubmissionOverview, SubmissionVersion, UploadResult } from "./types";
import styles from "./SubmissionPanel.module.css";

interface Props {
  overview: SubmissionOverview;
  onUpload: (file: File) => Promise<UploadResult>;
  onFinalize: (versionId: string) => Promise<FinalizeResult>;
  /** İmzalı/izole oyun URL'sini istek anında verir. */
  onPreview: (versionId: string) => Promise<PreviewResult>;
}

const kb = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export function SubmissionPanel({ overview, onUpload, onFinalize, onPreview }: Props) {
  const [file, setFile] = useState<FileUploadState>({ status: "idle" });
  const last = useRef<File | null>(null);
  const [locked, setLocked] = useState(overview.locked);
  const [finalId, setFinalId] = useState(overview.finalVersionId);
  const [confirming, setConfirming] = useState<SubmissionVersion | null>(null);
  const [finBusy, setFinBusy] = useState(false);
  const [finErr, setFinErr] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ id: string; url: string } | null>(null);
  const [previewErr, setPreviewErr] = useState<string | null>(null);

  const effectiveDeadline = overview.extendedUntil ?? overview.deadlineAt;

  async function upload(f: File) {
    last.current = f;
    setFile({ status: "uploading", name: f.name });
    let r: UploadResult;
    try { r = await onUpload(f); } catch { r = { ok: false, kind: "error" }; }
    if (r.ok) setFile(r.scan === "rejected" ? { status: "rejected", name: f.name, reason: r.reason } : { status: "uploaded-pending-scan", name: f.name });
    else if (r.kind === "locked") { setLocked(true); setFile({ status: "idle" }); }
    else setFile({ status: "failed", name: f.name });
  }

  async function finalize() {
    if (!confirming || finBusy) return;
    setFinBusy(true); setFinErr(null);
    let r: FinalizeResult;
    try { r = await onFinalize(confirming.id); } catch { r = { ok: false, kind: "error" }; }
    setFinBusy(false);
    if (r.ok) { setFinalId(confirming.id); setConfirming(null); }
    else if (r.kind === "locked") { setLocked(true); setConfirming(null); }
    else setFinErr(`İşlem tamamlanmadı. Final sürüm kesinleştirilmiş sayılmıyor. Tekrar dene.${r.correlationId ? ` Sorun sürerse destek ekibine şu kodu ilet: ${r.correlationId}` : ""}`);
  }

  async function openPreview(v: SubmissionVersion) {
    setPreviewErr(null);
    let r: PreviewResult;
    try { r = await onPreview(v.id); } catch { r = { error: true }; }
    if ("error" in r) { setPreviewErr("Ön izleme şu anda açılamadı. Tekrar dene."); return; }
    // Savunma: oyun ana siteyle AYNI origin'de sunulmamalı (çerez/oturum erişimi riski).
    try { if (new URL(r.url, window.location.href).origin === window.location.origin) { setPreviewErr("Ön izleme güvenlik nedeniyle açılmadı (ayrı alan adı gerekir)."); return; } }
    catch { setPreviewErr("Ön izleme adresi geçersiz."); return; }
    setPreview({ id: v.id, url: r.url });
  }

  return (
    <div className={styles.page}>
      <section className={styles.card} aria-labelledby="sub-dl">
        <h2 id="sub-dl" className={styles.h2}>Son tarih</h2>
        <CriticalDate label={overview.extendedUntil ? "Uzatılmış son teslim" : "Son teslim"} at={effectiveDeadline} />
        {overview.extendedUntil && <p className={styles.muted}>Asıl son tarih: {formatTrDateTime(overview.deadlineAt)}</p>}
        {finalId && <p><StatusBadge tone="success">Jüri için kesinleştirildi</StatusBadge></p>}
        {overview.awaitingOrganizerApproval && <p><StatusBadge tone="info">Organizatör onayı bekleniyor</StatusBadge></p>}
      </section>

      {locked ? (
        <StateMessage kind="readonly" title="Teslim süresi sona erdi">
          {overview.lockReason ?? "Yeni sürüm yüklenemez. Mevcut sürümlerini aşağıda görebilirsin."}
        </StateMessage>
      ) : (
        <section aria-labelledby="sub-up">
          <h2 id="sub-up" className={styles.h2}>Yeni sürüm yükle</h2>
          <FileUpload label="Oyun sürümü (.zip)" required rulesText={overview.rules.rulesText} accept={overview.rules.accept} maxBytes={overview.rules.maxBytes}
            state={file} onSelect={(f) => void upload(f)} onRetry={() => last.current && void upload(last.current)}
            onRemove={() => { last.current = null; setFile({ status: "idle" }); }} />
          <p className={styles.muted}>Her yükleme yeni bir sürümdür; önceki sürümler değişmez.</p>
        </section>
      )}

      <section aria-labelledby="sub-v">
        <h2 id="sub-v" className={styles.h2}>Sürüm geçmişi</h2>
        {overview.versions.length === 0 ? (
          <p className={styles.muted}>Henüz sürüm yüklemedin.</p>
        ) : (
          <table className={styles.table}>
            <thead><tr><th scope="col">Sürüm</th><th scope="col">Tarih</th><th scope="col">Durum</th><th scope="col">Hash</th><th scope="col"><span className={styles.sr}>İşlem</span></th></tr></thead>
            <tbody>
              {overview.versions.map((v, i) => {
                const isFinal = finalId === v.id;
                const s = isFinal ? VERSION_LABEL.final : VERSION_LABEL[v.status];
                const canFinalize = !locked && !finalId && v.status === "ready";
                return (
                  <tr key={v.id}>
                    <th scope="row">Sürüm {overview.versions.length - i} <span className={styles.muted}>({kb(v.sizeBytes)})</span></th>
                    <td><time dateTime={v.createdAt}>{formatTrDateTime(v.createdAt)}</time></td>
                    <td>
                      <StatusBadge tone={s.tone}>{s.text}</StatusBadge>
                      {v.status === "rejected" && <p className={styles.err}>{v.reason ?? "ZIP içinde desteklenmeyen bir dosya türü bulundu. İzin verilen türleri kontrol edip yeni sürüm yükle."}</p>}
                    </td>
                    <td><code className={styles.hash} title={v.hash}>{v.hash.slice(0, 12)}…</code></td>
                    <td className={styles.actions}>
                      {(v.status === "ready" || v.status === "final" || v.status === "published") && <Button variant="tertiary" onClick={() => void openPreview(v)} aria-label={`Sürüm ${overview.versions.length - i}: ön izlemeyi aç`}>Ön izleme</Button>}
                      {canFinalize && <Button variant="secondary" onClick={() => { setFinErr(null); setConfirming(v); }} aria-label={`Sürüm ${overview.versions.length - i}: final yap`}>Final yap</Button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {previewErr && <p className={styles.err} role="alert">{previewErr}</p>}
      </section>

      {preview && (
        <section aria-labelledby="sub-pv">
          <h2 id="sub-pv" className={styles.h2}>Ön izleme</h2>
          {/* Ayrı origin + sandbox: oyun ana origin çerezine/DOM'una erişemez. Tam ekran/ses izinleri ürün kararına bağlı → kapalı. */}
          <iframe title="Oyun ön izlemesi" src={preview.url} className={styles.frame} loading="lazy" referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-pointer-lock" />
          <Button variant="tertiary" onClick={() => setPreview(null)}>Ön izlemeyi kapat</Button>
        </section>
      )}

      <Dialog open={confirming !== null} onOpenChange={(o) => { if (!o) setConfirming(null); }} title="Final sürümü kesinleştir"
        description="Bu işlem geri alınamaz. Kesinleştirdiğin sürüm jüriye gider ve yeni sürüm yükleyemezsin.">
        {finErr && <p className={styles.err} role="alert">{finErr}</p>}
        <div className={styles.row}>
          <Button onClick={() => setConfirming(null)}>Vazgeç</Button>
          <Button variant="primary" loading={finBusy} onClick={() => void finalize()}>{finBusy ? "Kesinleştiriliyor…" : "Final sürümü kesinleştir"}</Button>
        </div>
      </Dialog>
    </div>
  );
}
