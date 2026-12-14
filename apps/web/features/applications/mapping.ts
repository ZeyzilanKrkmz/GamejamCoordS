import type { ApplicationInput, ApplicationStatus, FormResponse } from "@baun/contracts";
import type { ApplicantStatus, FormValues, FormVersion } from "./types";

/** API yanıtları ile görünüm tipleri arasındaki tek çeviri noktası (saf fonksiyonlar). */
export interface MyApplication {
  id: string;
  status: ApplicationStatus;
  studentNo: string;
  faculty: string;
  department: string;
  answers: Record<string, string | boolean>;
  submittedAt: string | null;
  transcript: { name: string; size: number; status: string } | null;
}

export const TRANSCRIPT_MAX_BYTES = 5 * 1024 * 1024;

const option = (v: string) => ({ value: v, label: v });

export function toFormVersion(form: FormResponse): FormVersion {
  const base = [
    { id: "studentNo", label: "Öğrenci numarası", type: "text" as const, required: true, maxLength: 20, help: "4-20 harf veya rakam." },
    { id: "faculty", label: "Fakülte", type: "select" as const, required: true, options: form.faculties.map((f) => option(f.name)) },
    {
      id: "department", label: "Bölüm", type: "select" as const, required: true,
      dependsOn: { field: "faculty", options: Object.fromEntries(form.faculties.map((f) => [f.name, f.departments.map(option)])) },
    },
  ];
  const fields = form.fields.map((f) => ({
    id: f.key, label: f.label, type: f.type, required: f.required, maxLength: f.maxLength, options: f.options?.map(option),
  }));
  return {
    id: String(form.version),
    steps: [
      { id: "kimlik", title: "Öğrenci bilgileri", fields: base },
      { id: "basvuru", title: "Başvuru soruları ve belge", fields },
    ],
    transcript: {
      required: form.requireTranscript,
      rulesText: "PDF, JPEG veya PNG; en fazla 5 MB. Yüklemeden önce taslağını kaydet.",
      accept: ".pdf,.jpg,.jpeg,.png",
      maxBytes: TRANSCRIPT_MAX_BYTES,
    },
  };
}

export function toFormValues(app: MyApplication | null): FormValues {
  if (!app) return {};
  return { ...app.answers, studentNo: app.studentNo, faculty: app.faculty, department: app.department };
}

/** Yalnız formda tanımlı ve dolu cevaplar gönderilir; sunucu bilinmeyen anahtarı reddeder. */
export function toApplicationInput(values: FormValues, answerKeys: string[], submit: boolean): ApplicationInput {
  const text = (k: string) => (typeof values[k] === "string" ? (values[k] as string).trim() : "");
  const answers = Object.fromEntries(
    answerKeys.flatMap((k) => (values[k] === undefined || values[k] === "" ? [] : [[k, values[k]!] as const])),
  );
  return { studentNo: text("studentNo"), faculty: text("faculty"), department: text("department"), answers, submit };
}

export function toFieldErrors(details: unknown): Record<string, string> {
  if (!Array.isArray(details)) return {};
  return Object.fromEntries(
    details.map((d: { path: string | Array<string | number>; message: string }) => {
      const path = Array.isArray(d.path) ? d.path.join(".") : d.path;
      return [path.replace(/^answers\./, ""), d.message];
    }),
  );
}

export function toApplicantStatus(app: MyApplication | null): ApplicantStatus {
  if (!app || app.status === "draft") return { stage: "draft" };
  const scan = app.transcript?.status;
  const transcript = scan === undefined ? undefined : scan === "clean" ? "clean" : scan === "pending_scan" ? "pending" : "rejected";
  const base = { submittedAt: app.submittedAt ?? undefined, transcript } as const;
  switch (app.status) {
    case "submitted": return { ...base, stage: transcript === "pending" || transcript === "rejected" ? "scanning" : "in_review" };
    case "accepted": return { ...base, stage: "decided", decision: { kind: "primary" } };
    case "confirmed": return { ...base, stage: "decided", decision: { kind: "primary", confirmed: true } };
    case "waitlisted": return { ...base, stage: "decided", decision: { kind: "waitlist" } };
    case "rejected": return { ...base, stage: "decided", decision: { kind: "rejected" } };
    default: return { ...base, stage: "decided", decision: { kind: "declined" } };
  }
}
