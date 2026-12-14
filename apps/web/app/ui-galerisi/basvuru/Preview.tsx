"use client";

import { useRef, useState } from "react";
import { ApplicantStatusView } from "@/features/applications/ApplicantStatusView";
import { ApplicationForm } from "@/features/applications/ApplicationForm";
import { CandidateReview } from "@/features/applications/CandidateReview";
import type { ApplicantStatus, Candidate, Criterion, FormVersion } from "@/features/applications/types";
import type { FileUploadState } from "@/ui";

/** YALNIZ önizleme: sunucu cevaplarını taklit eder. */
const FORM: FormVersion = {
  id: "form-v3",
  transcript: { required: true, rulesText: "PDF, en fazla 5 MB. Yüklediğin dosya güvenlik taramasından geçmeden başvurun gönderilemez.", accept: "application/pdf", maxBytes: 5 * 1024 * 1024 },
  steps: [
    { id: "s1", title: "Kişisel bilgiler", fields: [
      { id: "name", label: "Ad soyad", type: "text", required: true },
      { id: "faculty", label: "Fakülte", type: "select", required: true, options: [{ value: "muh", label: "Mühendislik Fakültesi" }, { value: "gsf", label: "Güzel Sanatlar ve Tasarım Fakültesi" }] },
      { id: "year", label: "Sınıf", type: "number", required: true },
    ] },
    { id: "s2", title: "Motivasyon", fields: [
      { id: "why", label: "Neden katılmak istiyorsun?", type: "textarea", required: true, help: "Kısa ve net yaz.", maxLength: 600 },
      { id: "kvkk", label: "Bilgilendirme metnini okudum", type: "checkbox", required: true },
    ] },
    { id: "s3", title: "Transkript", fields: [] },
  ],
};

export function FormPreview({ tarama, gonderim }: { tarama: string; gonderim: string }) {
  const [file, setFile] = useState<FileUploadState>({ status: "idle" });
  const last = useRef<File | null>(null);
  async function upload(f: File) {
    last.current = f;
    setFile({ status: "uploading", name: f.name, progress: 40 });
    await new Promise((r) => setTimeout(r, 900));
    if (tarama === "hata") { setFile({ status: "failed", name: f.name }); return; }
    setFile({ status: "uploaded-pending-scan", name: f.name });
    if (tarama === "bekle") return;
    await new Promise((r) => setTimeout(r, 1800));
    setFile(tarama === "ret" ? { status: "rejected", name: f.name } : { status: "clean", name: f.name });
  }
  return (
    <ApplicationForm form={FORM} editableUntil="2026-12-20T20:59:00Z" file={file}
      onFileSelect={(f) => void upload(f)} onFileRetry={() => last.current && void upload(last.current)} onFileRemove={() => setFile({ status: "idle" })}
      onSaveDraft={async () => { await new Promise((r) => setTimeout(r, 500)); return { ok: true, savedAt: "2026-12-08T08:00:00Z" }; }}
      onSubmit={async () => {
        await new Promise((r) => setTimeout(r, 800));
        if (gonderim === "dogrulama") return { ok: false, kind: "validation", fieldErrors: { why: "En az 50 karakter yaz." } };
        if (gonderim === "kilit") return { ok: false, kind: "locked" };
        if (gonderim === "hata") return { ok: false, kind: "error", correlationId: "c0ffee-1234" };
        return { ok: true };
      }} />
  );
}

const STATUSES: Record<string, ApplicantStatus> = {
  gonderildi: { stage: "submitted", submittedAt: "2026-12-08T08:00:00Z", editableUntil: "2026-12-20T20:59:00Z" },
  tarama: { stage: "scanning", submittedAt: "2026-12-08T08:00:00Z", transcript: "pending", editableUntil: "2026-12-20T20:59:00Z" },
  "tarama-ret": { stage: "scanning", submittedAt: "2026-12-08T08:00:00Z", transcript: "rejected" },
  degerlendirme: { stage: "in_review", submittedAt: "2026-12-08T08:00:00Z" },
  asil: { stage: "decided", submittedAt: "2026-12-08T08:00:00Z", decision: { kind: "primary", confirmBy: "2026-12-18T20:59:00Z" } },
  yedek: { stage: "decided", decision: { kind: "waitlist", confirmBy: "2026-12-18T20:59:00Z", emailDelayed: true } },
  ret: { stage: "decided", decision: { kind: "rejected", nextEventNote: "Bir sonraki etkinlikte yeniden başvurabilirsin." } },
  taslak: { stage: "draft" },
};

export function StatusPreview({ durum, onayla }: { durum: string; onayla: string }) {
  return <ApplicantStatusView status={STATUSES[durum] ?? STATUSES.asil}
    onConfirm={async () => { await new Promise((r) => setTimeout(r, 700)); return onayla === "sure" ? { ok: false, kind: "expired" } : onayla === "hata" ? { ok: false, kind: "error", correlationId: "c0ffee-1234" } : { ok: true }; }} />;
}

const CRITERIA: Criterion[] = [
  { id: "c1", label: "Motivasyon", weight: 60, min: 0, max: 10 },
  { id: "c2", label: "Akademik durum", weight: 40, min: 0, max: 10 },
];
const CANDIDATE: Candidate = { id: "a1", name: "Elif Kaya", faculty: "Mühendislik Fakültesi", submittedAt: "2026-12-08T08:00:00Z", status: "reviewing", previouslyRejected: true };

export function ReviewPreview({ karar }: { karar: string }) {
  return <CandidateReview candidate={CANDIDATE} criteria={CRITERIA}
    onOpenTranscript={async () => ({ error: true })}
    onSaveScores={async () => { await new Promise((r) => setTimeout(r, 500)); return { ok: true }; }}
    onDecide={async (a) => { await new Promise((r) => setTimeout(r, 600)); return karar === "dolu" && a === "primary" ? { ok: false, kind: "quota_full" } : { ok: true }; }} />;
}
