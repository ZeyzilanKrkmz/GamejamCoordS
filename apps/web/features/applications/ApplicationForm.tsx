"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button, CriticalDate, Field, FileUpload } from "@/ui";
import type { FileUploadState } from "@/ui";
import { useRegisterUnsaved } from "@/features/event-shell/unsaved";
import { formatTrDateTime } from "@/lib/format-date";
import type { FormField, FormValues, FormVersion, SaveResult, SubmitResult } from "./types";
import styles from "./ApplicationForm.module.css";

interface Props {
  form: FormVersion;
  initialValues?: FormValues;
  editableUntil?: string;
  draftSavedAt?: string;
  /** Transkript durumu ve işlemleri (yükleme/tarama sunucuda yürür; bu bileşen yalnız sunar). */
  file: FileUploadState;
  onFileSelect: (f: File) => void;
  onFileRemove?: () => void;
  onFileRetry?: () => void;
  onSaveDraft: (values: FormValues) => Promise<SaveResult>;
  onSubmit: (values: FormValues, formVersionId: string) => Promise<SubmitResult>;
}

function isEmpty(f: FormField, v: string | boolean | undefined) {
  return f.type === "checkbox" ? v !== true : typeof v !== "string" || v.trim() === "";
}

/**
 * Sürümlü dinamik form. Adım URL'de (?adim=) tutulur: geri/ileri çalışır. Hata sonrası veri silinmez.
 * İstemci doğrulaması yalnız ergonomidir (zorunlu alan); sunucu doğrulaması nihaidir.
 * Gönderim tarama bitmeden başarı saymaz: transkript `clean` olmalı (sunucu yine doğrular).
 */
export function ApplicationForm({ form, initialValues, editableUntil, draftSavedAt, file, onFileSelect, onFileRemove, onFileRetry, onSaveDraft, onSubmit }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const total = form.steps.length;
  const stepNo = Math.min(Math.max(parseInt(sp.get("adim") ?? "1", 10) || 1, 1), total);
  const step = form.steps[stepNo - 1];
  const isLast = stepNo === total;

  const [values, setValues] = useState<FormValues>(initialValues ?? {});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<null | "save" | "submit">(null);
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [dirty, setDirty] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  useRegisterUnsaved("application-form", dirty && !submitted);

  useEffect(() => { if (Object.keys(errors).length) summary.current?.focus(); }, [errors]);

  function goto(n: number) {
    const q = new URLSearchParams(sp.toString());
    q.set("adim", String(n));
    router.replace(`${pathname}?${q.toString()}`, { scroll: false });
  }
  function set(id: string, v: string | boolean) {
    // Bağlı alanlar (ör. fakülte değişince bölüm) temizlenir.
    const dependents = form.steps.flatMap((s) => s.fields).filter((f) => f.dependsOn?.field === id);
    setValues((s) => ({ ...s, ...Object.fromEntries(dependents.map((f) => [f.id, ""])), [id]: v }));
    setDirty(true); setMsg(null);
  }

  function validate(fields: FormField[]): Record<string, string> {
    const e: Record<string, string> = {};
    for (const f of fields) if (f.required && isEmpty(f, values[f.id])) e[f.id] = `${f.label} alanı zorunludur.`;
    return e;
  }

  function next() {
    const e = validate(step.fields);
    setErrors(e);
    if (Object.keys(e).length === 0) goto(stepNo + 1);
  }

  async function save() {
    if (pending) return;
    setPending("save"); setMsg(null);
    let r: SaveResult;
    try { r = await onSaveDraft(values); } catch { r = { ok: false }; }
    setPending(null);
    if (r.ok) { setDirty(false); setMsg({ tone: "ok", text: "Başvurun taslak olarak kaydedildi." }); }
    else setMsg({ tone: "err", text: r.message ?? `İşlem tamamlanmadı. Değişikliklerin kaydedilmiş sayılmıyor. Tekrar dene.${r.correlationId ? ` Sorun sürerse destek ekibine şu kodu ilet: ${r.correlationId}` : ""}` });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isLast) { next(); return; }
    if (pending) return;
    const all = form.steps.flatMap((s) => s.fields);
    const local = validate(all);
    if (form.transcript.required && file.status !== "clean") {
      setErrors({ ...local, __file: "Transkriptin güvenlik kontrolü tamamlanmadan başvuruyu gönderemezsin." });
      return;
    }
    if (Object.keys(local).length) { setErrors(local); return; }
    setErrors({}); setPending("submit"); setMsg(null);
    let r: SubmitResult;
    try { r = await onSubmit(values, form.id); } catch { r = { ok: false, kind: "error" }; }
    setPending(null);
    if (r.ok) { setSubmitted(true); setDirty(false); setMsg({ tone: "ok", text: "Başvurun alındı." }); return; }
    if (r.kind === "validation") {
      setErrors(r.fieldErrors);
      const first = form.steps.findIndex((s) => s.fields.some((f) => r.fieldErrors[f.id]));
      if (first >= 0) goto(first + 1);
    }
    else if (r.kind === "locked") setMsg({ tone: "err", text: "Başvuru süresi sona erdi. Girdiğin bilgiler korunuyor ancak gönderilemedi." });
    else setMsg({ tone: "err", text: r.message ?? `İşlem tamamlanmadı. Değişikliklerin kaydedilmiş sayılmıyor. Tekrar dene.${r.correlationId ? ` Sorun sürerse destek ekibine şu kodu ilet: ${r.correlationId}` : ""}` });
  }

  const errorEntries = Object.entries(errors);
  const fieldLabel = (id: string) => form.steps.flatMap((s) => s.fields).find((f) => f.id === id)?.label ?? "Transkript";

  if (submitted) return <p className={styles.ok} role="status">Başvurun alındı. Durumunu Durum sekmesinden takip edebilirsin.</p>;

  return (
    <form onSubmit={submit} noValidate className={styles.form}>
      <p className={styles.steps} aria-live="polite">Adım {stepNo}/{total}: <strong>{step.title}</strong></p>
      {editableUntil && <p className={styles.muted}>{formatTrDateTime(editableUntil)} tarihine kadar güncelleyebilirsin.</p>}
      {draftSavedAt && <p className={styles.muted}>Taslak {formatTrDateTime(draftSavedAt)} tarihinde kaydedildi.</p>}

      {errorEntries.length > 0 && (
        <div ref={summary} tabIndex={-1} role="alert" className={styles.summary}>
          <p><strong>Formda düzeltmen gereken alanlar var:</strong></p>
          <ul>
            {errorEntries.map(([id, text]) => (
              <li key={id}>{id === "__file" ? text : <a href={`#f-${id}`}>{fieldLabel(id)}: {text}</a>}</li>
            ))}
          </ul>
        </div>
      )}

      {step.fields.map((f) => {
        const field = f.dependsOn ? { ...f, options: f.dependsOn.options[String(values[f.dependsOn.field] ?? "")] ?? [] } : f;
        return <FieldView key={f.id} f={field} value={values[f.id]} error={errors[f.id]} onChange={(v) => set(f.id, v)} />;
      })}

      {isLast && (
        <FileUpload label="Transkript" required={form.transcript.required} rulesText={form.transcript.rulesText}
          accept={form.transcript.accept} maxBytes={form.transcript.maxBytes} state={file}
          onSelect={(f) => { setDirty(true); onFileSelect(f); }} onRemove={onFileRemove} onRetry={onFileRetry} />
      )}

      {msg && <p className={msg.tone === "ok" ? styles.ok : styles.err} role={msg.tone === "ok" ? "status" : "alert"}>{msg.text}</p>}

      <div className={styles.actions}>
        {stepNo > 1 && <Button onClick={() => goto(stepNo - 1)}>Geri</Button>}
        <Button onClick={() => void save()} loading={pending === "save"}>{pending === "save" ? "Kaydediliyor…" : "Taslak kaydet"}</Button>
        {isLast
          ? <Button type="submit" variant="primary" loading={pending === "submit"}>{pending === "submit" ? "Gönderiliyor…" : "Başvuruyu gönder"}</Button>
          : <Button type="submit" variant="primary">İleri</Button>}
      </div>
      {editableUntil && <CriticalDate label="Son düzenleme" at={editableUntil} />}
    </form>
  );
}

function FieldView({ f, value, error, onChange }: { f: FormField; value: string | boolean | undefined; error?: string; onChange: (v: string | boolean) => void }) {
  const common = { label: f.label, required: f.required, help: f.help, error };
  if (f.type === "textarea") return <div id={`f-${f.id}`}><Field {...common} multiline rows={4} maxLength={f.maxLength} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} /></div>;
  if (f.type === "checkbox")
    return (
      <div id={`f-${f.id}`} className={styles.check}>
        <label><input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} aria-invalid={error ? true : undefined} /> {f.label} <span className={styles.muted}>{f.required ? "(zorunlu)" : "(isteğe bağlı)"}</span></label>
        {f.help && <p className={styles.muted}>{f.help}</p>}
        {error && <p className={styles.err}>Hata: {error}</p>}
      </div>
    );
  if (f.type === "select")
    return (
      <div id={`f-${f.id}`} className={styles.select}>
        <label>{f.label} <span className={styles.muted}>{f.required ? "(zorunlu)" : "(isteğe bağlı)"}</span>
          <select value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} required={f.required} aria-invalid={error ? true : undefined}>
            <option value="">Seç</option>
            {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
        {f.help && <p className={styles.muted}>{f.help}</p>}
        {error && <p className={styles.err}>Hata: {error}</p>}
      </div>
    );
  return <div id={`f-${f.id}`}><Field {...common} type={f.type === "number" ? "number" : "text"} maxLength={f.maxLength} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} /></div>;
}
