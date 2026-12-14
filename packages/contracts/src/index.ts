import { z } from "zod";

/** Etkinlik bazlı roller (sistem yöneticisi global; etkinlik rolü değildir). */
export const EVENT_ROLES = [
  "organizer", "trainer", "assistant_trainer", "jury", "participant", "applicant",
] as const;
export const EventRole = z.enum(EVENT_ROLES);
export type EventRole = z.infer<typeof EventRole>;

/** Yaşam döngüsü aşamaları (Bilgi Mimarisi §aşama). */
export const EVENT_PHASES = [
  "application", "selection", "camp", "jam", "judging", "results", "archive",
] as const;
export const EventPhase = z.enum(EVENT_PHASES);
export type EventPhase = z.infer<typeof EventPhase>;

export const Slug = z.string().min(3).max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const ApiError = z.object({
  code: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
});
export type ApiError = z.infer<typeof ApiError>;

export const HealthResponse = z.object({ status: z.enum(["ok", "degraded"]), db: z.boolean(), time: z.string() });
export type HealthResponse = z.infer<typeof HealthResponse>;

/** Lobi: kullanıcıya açık etkinlikler. Sunucu saatine göre hesaplanır. */
export const LobbyEvent = z.object({
  id: z.string().uuid(),
  slug: Slug,
  title: z.string(),
  year: z.number().int(),
  phase: EventPhase,
  roles: z.array(EventRole).min(1),
  group: z.enum(["active", "upcoming", "archive"]),
});
export type LobbyEvent = z.infer<typeof LobbyEvent>;
export const LobbyResponse = z.object({ events: z.array(LobbyEvent) });
export type LobbyResponse = z.infer<typeof LobbyResponse>;

/** Etkinlik bağlamı: rol çözümü + sunucunun doğruladığı gezinme. */
export const EventContext = z.object({
  event: z.object({ id: z.string().uuid(), slug: Slug, title: z.string(), phase: EventPhase, readonly: z.boolean() }),
  role: EventRole,
  roles: z.array(EventRole).min(1),
  allowedNavigation: z.array(z.string()),
});
export type EventContext = z.infer<typeof EventContext>;

export const CreateEventInput = z.object({
  slug: Slug,
  title: z.string().min(3).max(120),
  year: z.number().int().min(2024).max(2100),
});
export type CreateEventInput = z.infer<typeof CreateEventInput>;

export const AssignRoleInput = z.object({ userId: z.string().uuid(), role: EventRole });
export type AssignRoleInput = z.infer<typeof AssignRoleInput>;

/** Rol başına sekme slug'ları (Bilgi Mimarisi §7). Sunucu kaynağıdır; UI yalnızca görünümü üretir. */
export const ROLE_NAVIGATION: Record<EventRole, readonly string[]> = {
  applicant: ["genel", "basvurum", "durum", "duyurular"],
  participant: ["genel", "gorev-gunlugu", "egitim", "yoklama", "takim", "teslim", "destek"],
  trainer: ["genel", "program", "materyaller", "soru-cevap", "yoklama", "hakedis"],
  assistant_trainer: ["genel", "program", "materyaller", "soru-cevap", "yoklama", "hakedis"],
  jury: ["genel", "atamalarim", "puanlama", "kurallar", "sonuclar"],
  organizer: ["genel", "basvurular", "kamp", "yoklama", "takimlar", "jam", "teslimler", "juri", "medya", "operasyon", "ayarlar"],
};

/** Tema: `theme` görsel belirteçlerdir (açık); `secretTheme` yarışma teması metnidir (zaman kilitli). */
export const CreateThemeInput = z.object({
  theme: z.record(z.string().max(64), z.string().max(200)).default({}),
  secretTheme: z.string().min(1).max(500),
  revealAt: z.iso.datetime({ offset: true }),
});
export type CreateThemeInput = z.infer<typeof CreateThemeInput>;

export const ThemeResponse = z.object({
  version: z.number().int(),
  theme: z.record(z.string(), z.string()),
  revealed: z.boolean(),
  /** Yalnız sunucu saati reveal_at'i geçtiyse (veya organizatöre) dolu; aksi halde null. */
  secretTheme: z.string().nullable(),
  revealAt: z.string().nullable(),
});
export type ThemeResponse = z.infer<typeof ThemeResponse>;

export const AuditEntry = z.object({
  id: z.string().uuid(), action: z.string(), actorId: z.string().uuid().nullable(),
  eventId: z.string().uuid().nullable(), targetType: z.string().nullable(), targetId: z.string().nullable(),
  meta: z.unknown().nullable(), createdAt: z.string(),
});
export type AuditEntry = z.infer<typeof AuditEntry>;

// ---------------- Başvuru (F2) ----------------
export const APPLICATION_STATUSES = ["draft", "submitted", "accepted", "confirmed", "declined", "waitlisted", "rejected", "withdrawn"] as const;
export const ApplicationStatus = z.enum(APPLICATION_STATUSES);
export type ApplicationStatus = z.infer<typeof ApplicationStatus>;

const FieldKey = z.string().regex(/^[a-z][a-zA-Z0-9_]{0,39}$/);
export const FormField = z.object({
  key: FieldKey,
  label: z.string().min(1).max(160),
  type: z.enum(["text", "textarea", "select", "checkbox"]),
  required: z.boolean().default(false),
  options: z.array(z.string().min(1).max(120)).max(50).optional(),
  maxLength: z.number().int().min(1).max(5000).optional(),
}).refine((f) => f.type !== "select" || (f.options?.length ?? 0) > 0, { message: "select alanı seçenek ister" });
export type FormField = z.infer<typeof FormField>;

/** Form sürümü: alanlar, fakülte/bölüm listesi ve kurumsal e-posta alan adları koda gömülü değildir. */
export const CreateFormInput = z.object({
  fields: z.array(FormField).max(40).refine((fs) => new Set(fs.map((f) => f.key)).size === fs.length, { message: "alan anahtarları benzersiz olmalı" }),
  faculties: z.array(z.object({ name: z.string().min(1).max(120), departments: z.array(z.string().min(1).max(120)).min(1).max(60) })).min(1).max(40),
  allowedEmailDomains: z.array(z.string().toLowerCase().regex(/^[a-z0-9.-]+\.[a-z]{2,}$/)).min(1).max(10),
  /** Transkript yüklenmeden gönderim yapılamasın mı? Etkinlik formunun kararıdır. */
  requireTranscript: z.boolean().default(false),
});
export type CreateFormInput = z.infer<typeof CreateFormInput>;

export const FormResponse = CreateFormInput.extend({ version: z.number().int(), eventTitle: z.string() });
export type FormResponse = z.infer<typeof FormResponse>;

export const RegisterApplicantInput = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  name: z.string().trim().min(2).max(120),
  password: z.string().min(10).max(128),
});
export type RegisterApplicantInput = z.infer<typeof RegisterApplicantInput>;

export const ApplicationInput = z.object({
  studentNo: z.string().trim().regex(/^[A-Za-z0-9]{4,20}$/, "Öğrenci numarası 4-20 harf/rakam olmalı"),
  faculty: z.string().min(1).max(120),
  department: z.string().min(1).max(120),
  answers: z.record(z.string(), z.union([z.string(), z.boolean()])).default({}),
  submit: z.boolean().default(false),
});
export type ApplicationInput = z.infer<typeof ApplicationInput>;

export const emailDomainAllowed = (email: string, domains: readonly string[]) => {
  const host = email.toLowerCase().split("@")[1] ?? "";
  return domains.some((d) => host === d || host.endsWith(`.${d}`));
};

export interface AnswerIssue { path: string; message: string }
/** Form sürümüne göre cevap doğrulaması. Taslakta zorunluluk aranmaz; gönderimde aranır. */
export function validateApplication(form: CreateFormInput, input: ApplicationInput): AnswerIssue[] {
  const issues: AnswerIssue[] = [];
  const fac = form.faculties.find((f) => f.name === input.faculty);
  if (!fac) issues.push({ path: "faculty", message: "Geçersiz fakülte" });
  else if (!fac.departments.includes(input.department)) issues.push({ path: "department", message: "Geçersiz bölüm" });
  const known = new Set(form.fields.map((f) => f.key));
  for (const k of Object.keys(input.answers)) if (!known.has(k)) issues.push({ path: `answers.${k}`, message: "Bilinmeyen alan" });
  for (const f of form.fields) {
    const v = input.answers[f.key];
    const empty = v === undefined || v === "" || (f.type === "checkbox" && v !== true);
    if (empty) { if (input.submit && f.required) issues.push({ path: `answers.${f.key}`, message: "Zorunlu alan" }); continue; }
    if (f.type === "checkbox") { if (typeof v !== "boolean") issues.push({ path: `answers.${f.key}`, message: "Geçersiz değer" }); continue; }
    if (typeof v !== "string") { issues.push({ path: `answers.${f.key}`, message: "Metin bekleniyor" }); continue; }
    if (f.type === "select" && !f.options?.includes(v)) issues.push({ path: `answers.${f.key}`, message: "Geçersiz seçenek" });
    if (v.length > (f.maxLength ?? 2000)) issues.push({ path: `answers.${f.key}`, message: "Çok uzun" });
  }
  return issues;
}

// ---------------- Seçim ve kabul (F2) ----------------
export const EventSettingsInput = z.object({
  capacity: z.number().int().min(0).max(10000),
  priorRejectionBonus: z.number().int().min(0).max(100).default(0),
});
export type EventSettingsInput = z.infer<typeof EventSettingsInput>;

/** Aday değerlendirme kriteri. Ağırlık yüzdedir; bir etkinliğin kriterlerinin toplamı 100'dür. */
export const ScoringCriterion = z.object({
  key: z.string().regex(/^[a-z][a-z0-9_]{0,39}$/),
  label: z.string().trim().min(2).max(120),
  weight: z.number().int().min(1).max(100),
  min: z.number().int().min(0).max(100),
  max: z.number().int().min(0).max(100),
}).refine((c) => c.max > c.min, { message: "En yüksek puan, en düşükten büyük olmalı", path: ["max"] });
export type ScoringCriterion = z.infer<typeof ScoringCriterion>;

export const ScoringCriteriaInput = z.object({
  criteria: z.array(ScoringCriterion).min(1).max(10)
    .refine((cs) => new Set(cs.map((c) => c.key)).size === cs.length, { message: "kriter anahtarları benzersiz olmalı" })
    .refine((cs) => cs.reduce((sum, c) => sum + c.weight, 0) === 100, { message: "Ağırlıkların toplamı 100 olmalı" }),
});
export type ScoringCriteriaInput = z.infer<typeof ScoringCriteriaInput>;

export const ScoreInput = z.object({ scores: z.record(z.string(), z.number().int().min(0).max(100)), note: z.string().max(2000).optional() });
export type ScoreInput = z.infer<typeof ScoreInput>;

/**
 * 0-100 ağırlıklı puan (tam sayıya yuvarlanır). Her kriter kendi min-max aralığında ölçeklenir.
 * Eksik, fazla ya da aralık dışı puan varsa null. Sunucu ve arayüz aynı hesabı kullanır.
 */
export function weightedScore(criteria: readonly ScoringCriterion[], scores: Record<string, number>): number | null {
  if (criteria.length === 0 || Object.keys(scores).length !== criteria.length) return null;
  let total = 0;
  for (const c of criteria) {
    const v = scores[c.key];
    if (v === undefined || v < c.min || v > c.max) return null;
    total += (c.weight * (v - c.min)) / (c.max - c.min);
  }
  return Math.round(total);
}

export const DecisionInput = z.object({ decision: z.enum(["accept", "waitlist", "reject"]), reason: z.string().trim().max(1000).optional() });
export type DecisionInput = z.infer<typeof DecisionInput>;

export const InvitationResponseInput = z.object({ response: z.enum(["confirm", "decline"]) });
export type InvitationResponseInput = z.infer<typeof InvitationResponseInput>;

// ---------------- Kamp (F3) ----------------
export const CreateTrainingInput = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().max(4000).optional(),
  location: z.string().max(160).optional(),
  startsAt: z.iso.datetime({ offset: true }),
  endsAt: z.iso.datetime({ offset: true }),
  staffIds: z.array(z.string().uuid()).max(10).default([]),
}).refine((t) => new Date(t.endsAt) > new Date(t.startsAt), { message: "Bitiş, başlangıçtan sonra olmalı", path: ["endsAt"] });
export type CreateTrainingInput = z.infer<typeof CreateTrainingInput>;

export const OpenAttendanceInput = z.object({
  durationMinutes: z.number().int().min(5).max(240).default(30),
  codeTtlSeconds: z.number().int().min(30).max(60).default(45),
});
export type OpenAttendanceInput = z.infer<typeof OpenAttendanceInput>;

/** QR yükü (`baun-att....`) veya 6 haneli elle giriş kodu. */
export const CheckinInput = z.object({ code: z.string().trim().min(6).max(200) });
export type CheckinInput = z.infer<typeof CheckinInput>;

export const ATTENDANCE_STATUSES = ["present", "absent", "excused"] as const;
export const AttendanceStatus = z.enum(ATTENDANCE_STATUSES);
export type AttendanceStatus = z.infer<typeof AttendanceStatus>;
/** Elle değişiklik gerekçesiz yapılamaz (MD 02 §6); gerekçe denetim kaydına yazılır. */
export const ManualAttendanceInput = z.object({ userId: z.string().uuid(), status: AttendanceStatus, reason: z.string().trim().min(5).max(500) });
export type ManualAttendanceInput = z.infer<typeof ManualAttendanceInput>;

// ---------------- Hakediş (F3) ----------------
const Minor = z.number().int().min(0).max(100_000_000);
export const SetTariffInput = z.object({ role: z.enum(["trainer", "assistant_trainer"]), rateMinor: Minor });
export type SetTariffInput = z.infer<typeof SetTariffInput>;
export const ConfirmHoursInput = z.object({ userId: z.string().uuid(), minutes: z.number().int().min(1).max(1440) });
export type ConfirmHoursInput = z.infer<typeof ConfirmHoursInput>;
export const CorrectionInput = z.object({ minutes: z.number().int().min(0).max(1440), reason: z.string().trim().min(5).max(500) });
export type CorrectionInput = z.infer<typeof CorrectionInput>;
export const PaymentInput = z.object({ userId: z.string().uuid(), amountMinor: Minor.refine((n) => n > 0, "Tutar 0'dan büyük olmalı"), note: z.string().max(300).optional() });
export type PaymentInput = z.infer<typeof PaymentInput>;

/** Süre × saatlik ücret; kuruşa yuvarlanır (en yakın, .5 yukarı). Tüm hesaplar tamsayıdır. */
export const accrualAmount = (minutes: number, rateMinor: number) => Math.round((minutes * rateMinor) / 60);
