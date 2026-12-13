"use client";

import { useRef, useState } from "react";
import type { FileUploadState } from "@/ui";
import { ApplicationForm } from "./ApplicationForm";
import { saveDraft, submitApplication, uploadTranscript } from "./actions";
import type { FormValues, FormVersion } from "./types";

/**
 * Sunucu eylemlerine bağlı form. Yükleme ≠ temiz: `uploaded-pending-scan` yalnız sunucu "pending" derse;
 * "clean" yalnız sunucu taraması sonrası. Tarama durumu yoklaması API (SSE/poll, B-13) bağlanınca eklenir.
 */
export function ApplicationFormConnected({ form, initialValues, editableUntil, draftSavedAt }: { form: FormVersion; initialValues?: FormValues; editableUntil?: string; draftSavedAt?: string }) {
  const [file, setFile] = useState<FileUploadState>({ status: "idle" });
  const last = useRef<File | null>(null);

  async function upload(f: File) {
    last.current = f;
    setFile({ status: "uploading", name: f.name });
    const fd = new FormData();
    fd.set("file", f);
    const r = await uploadTranscript(fd).catch(() => ({ ok: false as const }));
    if (!r.ok) { setFile({ status: "failed", name: f.name }); return; }
    setFile(r.scan === "clean" ? { status: "clean", name: f.name } : r.scan === "rejected" ? { status: "rejected", name: f.name, reason: r.reason } : { status: "uploaded-pending-scan", name: f.name });
  }

  return (
    <ApplicationForm form={form} initialValues={initialValues} editableUntil={editableUntil} draftSavedAt={draftSavedAt}
      file={file} onFileSelect={(f) => void upload(f)} onFileRetry={() => last.current && void upload(last.current)}
      onFileRemove={() => { last.current = null; setFile({ status: "idle" }); }}
      onSaveDraft={saveDraft} onSubmit={submitApplication} />
  );
}
