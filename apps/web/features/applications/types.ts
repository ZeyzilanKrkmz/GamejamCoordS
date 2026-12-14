/**
 * GEÇİCİ tipler (ui-profile B-6/B-16). Backend sözleşmesi yok. Form alanları etkinliğin FORM SÜRÜMÜNDEN gelir;
 * koda sabit alan/e-posta domaini/fakülte listesi yazılmaz (defter §4). Sunucu doğrulaması nihai karardır.
 */
export type FieldType = "text" | "textarea" | "select" | "number" | "checkbox";

export interface FormField {
  id: string; label: string; type: FieldType; required: boolean;
  help?: string; maxLength?: number; options?: Array<{ value: string; label: string }>;
  /** Seçenekler başka bir alanın değerine bağlıysa (ör. bölüm fakülteye). */
  dependsOn?: { field: string; options: Record<string, Array<{ value: string; label: string }>> };
}
export interface FormStep { id: string; title: string; fields: FormField[] }

export interface FormVersion {
  id: string;
  steps: FormStep[];
  transcript: { required: boolean; rulesText: string; accept?: string; maxBytes?: number };
}

export type FormValues = Record<string, string | boolean>;

export type SaveResult = { ok: true; savedAt: string } | { ok: false; message?: string; correlationId?: string };
export type SubmitResult =
  | { ok: true }
  | { ok: false; kind: "validation"; fieldErrors: Record<string, string> }
  /** Son tarih geçti (423). */
  | { ok: false; kind: "locked" }
  | { ok: false; kind: "error"; message?: string; correlationId?: string };

export type ApplicationStage = "draft" | "submitted" | "scanning" | "in_review" | "decided";

export interface Decision {
  kind: "primary" | "waitlist" | "rejected" | "declined";
  /** Onay son tarihi (sunucu). */
  confirmBy?: string;
  confirmed?: boolean;
  /** Karar kaydedildi ama e-posta henüz gitmedi. */
  emailDelayed?: boolean;
  nextEventNote?: string;
}

export interface ApplicantStatus {
  stage: ApplicationStage;
  submittedAt?: string;
  /** Düzenleme son tarihi (sunucu). */
  editableUntil?: string;
  transcript?: "pending" | "clean" | "rejected";
  decision?: Decision;
}

export type ConfirmResult =
  | { ok: true }
  | { ok: false; kind: "expired" }
  | { ok: false; kind: "error"; correlationId?: string };

/** Organizatör değerlendirme (E09). */
export interface Candidate {
  id: string; name: string; faculty?: string; submittedAt: string;
  /** Önceki ret işareti; öncelik bonusu kuralı sunucudadır. */
  previouslyRejected?: boolean;
  status: "new" | "reviewing" | "scored" | "primary" | "waitlist" | "rejected" | "declined";
  rank?: number;
  /** Sunucunun ağırlıklı ortalaması + bonus (0-100 + bonus). */
  total?: number | null;
  /** Yalnız oturum sahibinin puanları ve özel notu. */
  myScores?: Record<string, number>;
  myNote?: string;
}
export interface Criterion { id: string; label: string; weight: number; min: number; max: number }
export type DecisionAction = "primary" | "waitlist" | "rejected";
export type DecideResult =
  | { ok: true }
  | { ok: false; kind: "quota_full" }
  | { ok: false; kind: "error"; message?: string; correlationId?: string };
