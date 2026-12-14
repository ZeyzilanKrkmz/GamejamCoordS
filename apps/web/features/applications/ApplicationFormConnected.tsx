"use client";

import { useRef, useState } from "react";
import type { FileUploadState } from "@/ui";
import { ApplicationForm } from "./ApplicationForm";
import { saveDraft, submitApplication, uploadTranscript } from "./actions";
import type { MyApplication } from "./mapping";
import type { FormValues, FormVersion } from "./types";

function fromServer(t: MyApplication["transcript"]): FileUploadState {
  if (!t) return { status: "idle" };
  if (t.status === "clean") return { status: "clean", name: t.name };
  if (t.status === "pending_scan") return { status: "uploaded-pending-scan", name: t.name };
  return { status: "rejected", name: t.name };
}

interface Props {
  eventSlug: string;
  form: FormVersion;
  initialValues?: FormValues;
  transcript?: MyApplication["transcript"];
  editableUntil?: string;
}

/**
 * Sunucu eylemlerine bağlı form. Yükleme ≠ temiz: `uploaded-pending-scan` yalnız sunucu "pending" derse;
 * "clean" yalnız sunucu taraması sonrası. Tarama durumu yoklaması API (SSE/poll, B-13) bağlanınca eklenir.
 */
export function ApplicationFormConnected({ eventSlug, form, initialValues, transcript = null, editableUntil }: Props) {
  const [file, setFile] = useState<FileUploadState>(() => fromServer(transcript));
  const last = useRef<File | null>(null);

  async function upload(f: File) {
    last.current = f;
    setFile({ status: "uploading", name: f.name });
    const fd = new FormData();
    fd.set("file", f);
    const r = await uploadTranscript(eventSlug, fd).catch(() => ({ ok: false as const, message: undefined }));
    if (!r.ok) { setFile({ status: "failed", name: f.name, message: r.message }); return; }
    setFile(r.scan === "clean" ? { status: "clean", name: f.name } : r.scan === "rejected" ? { status: "rejected", name: f.name, reason: r.reason } : { status: "uploaded-pending-scan", name: f.name });
  }

  return (
    <ApplicationForm form={form} initialValues={initialValues} editableUntil={editableUntil}
      file={file} onFileSelect={(f) => void upload(f)} onFileRetry={() => last.current && void upload(last.current)}
      onFileRemove={() => { last.current = null; setFile({ status: "idle" }); }}
      onSaveDraft={(values) => saveDraft(eventSlug, values)}
      onSubmit={(values, version) => submitApplication(eventSlug, values, version)} />
  );
}
