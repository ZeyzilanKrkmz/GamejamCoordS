"use client";

import { useId, useRef, useState } from "react";
import { Button } from "../Button";
import { StatusBadge } from "../Badge";
import type { BadgeTone } from "../Badge";
import styles from "./FileUpload.module.css";

/**
 * Yükleme ≠ hazır (05 §14). Durumlar ayrı tutulur; "temiz/hazır" yalnız sunucu taramasından sonra verilir.
 * Bileşen yalnız sunar; yükleme, tarama ve durum geçişleri çağıran tarafta/sunucuda yürür.
 */
export type FileUploadState =
  | { status: "idle" }
  | { status: "selected"; name: string; size: number }
  | { status: "uploading"; name: string; progress?: number }
  | { status: "uploaded-pending-scan"; name: string }
  | { status: "clean"; name: string }
  | { status: "rejected"; name: string; reason?: string }
  | { status: "processing"; name: string }
  | { status: "ready"; name: string }
  | { status: "failed"; name: string; message?: string };

const COPY: Record<Exclude<FileUploadState["status"], "idle">, { text: string; tone: BadgeTone }> = {
  selected: { text: "Dosya seçildi", tone: "neutral" },
  uploading: { text: "Dosya yükleniyor…", tone: "info" },
  "uploaded-pending-scan": { text: "Güvenlik taraması sürüyor", tone: "info" },
  clean: { text: "Dosya güvenlik kontrolünden geçti", tone: "success" },
  rejected: { text: "Dosya kabul edilmedi", tone: "danger" },
  processing: { text: "Dosya hazırlanıyor", tone: "info" },
  ready: { text: "Hazır", tone: "success" },
  failed: { text: "Yükleme tamamlanmadı", tone: "danger" },
};

interface Props {
  label: string;
  state: FileUploadState;
  /** Boyut/uzantı kuralı SEÇİMDEN ÖNCE görünür. */
  rulesText: string;
  accept?: string;
  maxBytes?: number;
  required?: boolean;
  onSelect: (file: File) => void;
  onRemove?: () => void;
  onRetry?: () => void;
}

function fmtSize(b: number) { return b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`; }

export function FileUpload({ label, state, rulesText, accept, maxBytes, required = false, onSelect, onRemove, onRetry }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const busy = state.status === "uploading";

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = ""; // aynı dosya tekrar seçilebilsin
    if (!f) return;
    if (maxBytes && f.size > maxBytes) { setLocalError(`Dosya çok büyük (${fmtSize(f.size)}). En fazla ${fmtSize(maxBytes)} yükleyebilirsin.`); return; }
    setLocalError(null);
    onSelect(f);
  }

  return (
    <div className={styles.field}>
      <p id={`${id}-l`} className={styles.label}>{label} <span className={styles.req}>{required ? "(zorunlu)" : "(isteğe bağlı)"}</span></p>
      <p id={`${id}-r`} className={styles.rules}>{rulesText}</p>
      <input ref={input} id={id} type="file" accept={accept} className={styles.hidden} onChange={pick}
        aria-labelledby={`${id}-l`} aria-describedby={`${id}-r`} disabled={busy} />
      <div className={styles.row}>
        <Button onClick={() => input.current?.click()} disabled={busy} aria-describedby={`${id}-r`}>
          {state.status === "idle" ? "Dosya seç" : "Başka dosya seç"}
        </Button>
        {state.status !== "idle" && (
          <span className={styles.name}>{state.name}</span>
        )}
      </div>
      <div aria-live="polite" className={styles.live}>
        {state.status !== "idle" && (
          <p className={styles.status}>
            <StatusBadge tone={COPY[state.status].tone}>{COPY[state.status].text}</StatusBadge>
            {state.status === "uploading" && state.progress !== undefined && (
              <progress value={state.progress} max={100} aria-label="Yükleme ilerlemesi" className={styles.progress} />
            )}
          </p>
        )}
        {state.status === "rejected" && (
          <p className={styles.err}>{state.reason ?? "Dosya içeriği kabul edilmedi. İzin verilen türleri kontrol edip yeni dosya yükle."}</p>
        )}
        {state.status === "failed" && (
          <p className={styles.err}>{state.message ?? "Dosya yüklenemedi. Seçtiğin dosya korunuyor; tekrar dene."}</p>
        )}
        {localError && <p className={styles.err}>{localError}</p>}
      </div>
      <div className={styles.row}>
        {state.status === "failed" && onRetry && <Button onClick={onRetry}>Tekrar dene</Button>}
        {onRemove && state.status !== "idle" && !busy && <Button variant="tertiary" onClick={onRemove}>Dosyayı kaldır</Button>}
      </div>
    </div>
  );
}
