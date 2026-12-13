"use client";

import { useState } from "react";
import { Button, Field } from "@/ui";
import { useCompanion } from "@/features/companion";
import { useRegisterUnsaved } from "@/features/event-shell/unsaved";
import { formatTrDateTime } from "@/lib/format-date";
import styles from "./DevlogComposer.module.css";

export interface DevlogValues { title: string; body: string; visibility: "me" | "team" }
export type DevlogResult = { ok: true; id: string } | { ok: false; message?: string; correlationId?: string };

interface Props {
  /** Gerçek gönderim (API) çağıran tarafta bağlanır; sunucu kimliği dönmeden başarı gösterilmez. */
  onSubmit: (values: DevlogValues) => Promise<DevlogResult>;
  onDone?: (id: string) => void;
  /** Sunucudaki otomatik taslağın son kayıt zamanı (ISO), varsa. */
  draftSavedAt?: string;
}

/**
 * Kalıcı etiketler, gönderim hatasında metin korunur, çift gönderim engeli, başarıda sunucu kimliği.
 * Markdown/sanitize politikası (B-10) belli değil: gövde şimdilik düz metin olarak ele alınır.
 * Dosya eki UI-7 `FileUpload` ile birlikte gelecek.
 */
export function DevlogComposer({ onSubmit, onDone, draftSavedAt }: Props) {
  const companion = useCompanion();
  const [values, setValues] = useState<DevlogValues>({ title: "", body: "", visibility: "team" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ message?: string; correlationId?: string } | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const dirty = (values.title !== "" || values.body !== "") && !done;
  useRegisterUnsaved("devlog-composer", dirty);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pending) return;
    if (!values.title.trim()) { setFieldError("Başlık boş bırakılamaz. Bir başlık yaz."); return; }
    setFieldError(null); setError(null); setPending(true);
    try {
      const res = await onSubmit(values);
      if (res.ok) {
        setDone(true);
        setValues({ title: "", body: "", visibility: values.visibility });
        companion.trigger("task_done");
        onDone?.(res.id);
      } else {
        setError({ message: res.message, correlationId: res.correlationId });
      }
    } catch {
      setError({});
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field label="Başlık" required value={values.title} error={fieldError ?? undefined}
        onChange={(e) => { setDone(false); setValues({ ...values, title: e.target.value }); }} />
      <Field label="Ne yaptın?" multiline rows={5} help="İsteğe bağlı. Düz metin yazabilirsin."
        value={values.body} onChange={(e) => { setDone(false); setValues({ ...values, body: e.target.value }); }} />
      <fieldset className={styles.fieldset}>
        <legend>Görünürlük</legend>
        <label><input type="radio" name="vis" checked={values.visibility === "team"} onChange={() => setValues({ ...values, visibility: "team" })} /> Takımım görsün</label>
        <label><input type="radio" name="vis" checked={values.visibility === "me"} onChange={() => setValues({ ...values, visibility: "me" })} /> Yalnız ben</label>
      </fieldset>
      {draftSavedAt && <p className={styles.muted}>Taslak {formatTrDateTime(draftSavedAt)} tarihinde kaydedildi.</p>}
      {error && (
        <p className={styles.error} role="alert">
          {error.message ?? "İşlem tamamlanmadı. Değişikliklerin kaydedilmiş sayılmıyor. Tekrar dene."}
          {error.correlationId && <> Sorun sürerse destek ekibine şu kodu ilet: <code>{error.correlationId}</code></>}
        </p>
      )}
      {done && <p className={styles.ok} role="status">Devlog yayımlandı.</p>}
      <div className={styles.actions}>
        <Button type="submit" variant="primary" loading={pending}>{pending ? "Yayımlanıyor…" : "Devlog yayımla"}</Button>
      </div>
    </form>
  );
}
