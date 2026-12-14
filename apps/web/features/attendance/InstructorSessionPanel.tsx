"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Button, Dialog, Field, StatusBadge } from "@/ui";
import { useRegisterUnsaved } from "@/features/event-shell/unsaved";
import { formatTrTime } from "@/lib/format-date";
import type { Attendee, InstructorSessionData, ManualChange, MutationResult } from "./types";
import styles from "./InstructorSessionPanel.module.css";

const STATUS_TEXT = { present: "Katıldı", absent: "Katılmadı", excused: "Mazeretli" } as const;
const TONE = { present: "success", absent: "danger", excused: "info" } as const;

interface Props {
  data: InstructorSessionData;
  /** Organizatör izleme görünümü: QR, manuel değişiklik ve kapatma yok. */
  readOnly?: boolean;
  onManualChange?: (c: ManualChange) => Promise<MutationResult>;
  onCloseSession?: () => Promise<MutationResult>;
}

/** Dönen QR'ı ÇİZER; üretmez/doğrulamaz. Süre sayacı yalnız görseldir (gerçek karar sunucuda). */
function QrImage({ value, size }: { value: string; size: number }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, { errorCorrectionLevel: "M", margin: 2, width: size, color: { dark: "#000000", light: "#ffffff" } })
      .then((u) => { if (alive) setSrc(u); }).catch(() => { if (alive) setSrc(null); });
    return () => { alive = false; };
  }, [value, size]);
  /* eslint-disable-next-line @next/next/no-img-element */
  return src ? <img src={src} width={size} height={size} alt="Yoklama QR kodu. Kod geçicidir ve kısa sürede yenilenir." className={styles.qr} /> : <div style={{ width: size, height: size }} className={styles.qrPlaceholder}>QR hazırlanıyor…</div>;
}

function useCountdown(expiresAt: string | undefined) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!expiresAt) { setLeft(null); return; }
    const tick = () => setLeft(Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 1000)));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);
  return left;
}

export function InstructorSessionPanel({ data, readOnly = false, onManualChange, onCloseSession }: Props) {
  const actions = !readOnly && Boolean(onManualChange);
  const left = useCountdown(data.qr?.expiresAt);
  const [fullscreen, setFullscreen] = useState(false);
  const [editing, setEditing] = useState<Attendee | null>(null);
  const [confirmClose, setConfirmClose] = useState(false);
  const [closeError, setCloseError] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);

  async function doClose() {
    if (!onCloseSession || closing) return;
    setClosing(true); setCloseError(null);
    let res: MutationResult;
    try { res = await onCloseSession(); } catch { res = { ok: false }; }
    setClosing(false);
    if (res.ok) setConfirmClose(false);
    else setCloseError(res.message ?? "İşlem tamamlanmadı. Oturum kapatılmış sayılmıyor. Tekrar dene.");
  }

  const open = data.status === "open";
  return (
    <div className={styles.page}>
      <section className={styles.card} aria-labelledby="ins-sum">
        <h2 id="ins-sum" className={styles.h2}>{data.sessionName}</h2>
        <p className={styles.muted}>
          <StatusBadge tone={open ? "success" : "locked"}>{open ? "Oturum açık" : "Oturum kapalı"}</StatusBadge>
        </p>
        <p className={styles.count} aria-live="polite">{data.presentCount}/{data.expectedCount} katılımcı geldi</p>
        {!readOnly && open && onCloseSession && <Button variant="danger" onClick={() => setConfirmClose(true)}>Oturumu kapat</Button>}
      </section>

      {!readOnly && open && data.qr && (
        <section className={styles.card} aria-labelledby="ins-qr">
          <h2 id="ins-qr" className={styles.h2}>Yoklama kodu</h2>
          <QrImage value={data.qr.value} size={280} />
          {data.qr.code && <p className={styles.count}>Elle giriş kodu: {data.qr.code}</p>}
          <p className={styles.muted}>
            Kod geçicidir. {left === null ? "" : left > 0 ? `${left} sn içinde yenilenir.` : "Yenileniyor…"}
          </p>
          <Button onClick={() => setFullscreen(true)}>Tam ekran göster</Button>
        </section>
      )}

      <section aria-labelledby="ins-list">
        <h2 id="ins-list" className={styles.h2}>Katılımcılar</h2>
        {data.attendees.length === 0 ? (
          <p className={styles.muted}>Henüz katılımcı yok.</p>
        ) : (
          <table className={styles.table}>
            <thead><tr><th scope="col">Ad</th><th scope="col">Durum</th><th scope="col">Saat</th>{actions && <th scope="col"><span className={styles.sr}>İşlem</span></th>}</tr></thead>
            <tbody>
              {data.attendees.map((a) => (
                <tr key={a.userId}>
                  <th scope="row">{a.name}</th>
                  <td><StatusBadge tone={TONE[a.status]}>{STATUS_TEXT[a.status]}</StatusBadge></td>
                  <td>{a.at ? formatTrTime(a.at) : "—"}</td>
                  {actions && (
                    <td>
                      {a.locked
                        ? <Button variant="tertiary" onClick={() => setEditing(a)} aria-label={`${a.name}: düzeltme ekle`}>Düzeltme ekle</Button>
                        : <Button variant="tertiary" onClick={() => setEditing(a)} aria-label={`${a.name}: durumu değiştir`}>Değiştir</Button>}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {data.qr && (
        <Dialog open={fullscreen} onOpenChange={setFullscreen} title="Yoklama kodu" description="Kapatmak için Escape tuşuna bas. Kod geçicidir.">
          <div className={styles.fullQr}><QrImage value={data.qr.value} size={Math.min(480, typeof window === "undefined" ? 360 : window.innerWidth - 96)} /></div>
          {data.qr.code && <p className={styles.count}>Elle giriş kodu: {data.qr.code}</p>}
          <p className={styles.muted}>{left === null ? "" : left > 0 ? `${left} sn içinde yenilenir.` : "Yenileniyor…"}</p>
        </Dialog>
      )}

      <Dialog open={confirmClose} onOpenChange={setConfirmClose} title="Oturumu kapat" description="Kapatınca katılımcılar bu oturum için yoklama veremez.">
        {closeError && <p className={styles.err} role="alert">{closeError}</p>}
        <div className={styles.row}>
          <Button onClick={() => setConfirmClose(false)}>Vazgeç</Button>
          <Button variant="danger" loading={closing} onClick={() => void doClose()}>{closing ? "Kapatılıyor…" : "Oturumu kapat"}</Button>
        </div>
      </Dialog>

      {editing && onManualChange && (
        <ManualChangeDialog attendee={editing} onClose={() => setEditing(null)} onSubmit={onManualChange} />
      )}
    </div>
  );
}

function ManualChangeDialog({ attendee, onClose, onSubmit }: { attendee: Attendee; onClose: () => void; onSubmit: (c: ManualChange) => Promise<MutationResult> }) {
  const [to, setTo] = useState<ManualChange["to"]>(attendee.status);
  const [reason, setReason] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [fieldErr, setFieldErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  useRegisterUnsaved("manual-attendance", reason.length > 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pending) return;
    if (reason.trim().length < 5) { setFieldErr("Gerekçe zorunludur. Değişikliğin nedenini en az 5 karakterle yaz."); return; }
    setFieldErr(null); setErr(null); setPending(true);
    let res: MutationResult;
    try { res = await onSubmit({ userId: attendee.userId, to, reason: reason.trim() }); } catch { res = { ok: false }; }
    setPending(false);
    if (res.ok) onClose();
    else setErr(res.message ?? "İşlem tamamlanmadı. Değişikliklerin kaydedilmiş sayılmıyor. Tekrar dene.");
  }

  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}
      title={attendee.locked ? `Düzeltme ekle: ${attendee.name}` : `Durumu değiştir: ${attendee.name}`}
      description={`Önceki durum: ${STATUS_TEXT[attendee.status]}. Değişiklik gerekçesiyle birlikte denetim kaydına yazılır.`}>
      <form onSubmit={submit} className={styles.form} noValidate>
        <fieldset className={styles.fieldset}>
          <legend>Yeni durum</legend>
          {(["present", "absent", "excused"] as const).map((s) => (
            <label key={s}><input type="radio" name="to" checked={to === s} onChange={() => setTo(s)} /> {STATUS_TEXT[s]}</label>
          ))}
        </fieldset>
        <Field label="Gerekçe" required multiline rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} error={fieldErr ?? undefined} />
        {err && <p className={styles.err} role="alert">{err}</p>}
        <div className={styles.row}>
          <Button onClick={onClose}>Vazgeç</Button>
          <Button type="submit" variant="primary" loading={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</Button>
        </div>
      </form>
    </Dialog>
  );
}
