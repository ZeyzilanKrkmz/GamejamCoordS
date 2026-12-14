import { sql } from "drizzle-orm";
import {
  bigint, boolean, check, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";
import { APPLICATION_STATUSES, EVENT_PHASES, EVENT_ROLES } from "@baun/contracts";

export const eventPhase = pgEnum("event_phase", EVENT_PHASES);
export const eventRole = pgEnum("event_role", EVENT_ROLES);
export const applicationStatus = pgEnum("application_status", APPLICATION_STATUSES);

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/** Better Auth ile uyumlu çekirdek kullanıcı tablosu (F1'de auth paketi genişletir). */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  emailVerified: boolean("email_verified").notNull().default(false),
  isSystemAdmin: boolean("is_system_admin").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  image: text("image"),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("users_email_uk").on(sql`lower(${t.email})`)]);

export const events = pgTable("events", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  year: integer("year").notNull(),
  phase: eventPhase("phase").notNull().default("application"),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
  /** Asil kontenjan; null iken kabul verilemez. */
  capacity: integer("capacity"),
  /** Önceki etkinlikte reddedilmiş adaya sıralamada eklenen puan. */
  priorRejectionBonus: integer("prior_rejection_bonus").notNull().default(0),
  /** Aday değerlendirme kriterleri (ScoringCriterion[]). */
  selectionCriteria: jsonb("selection_criteria"),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: createdAt(),
}, (t) => [check("events_capacity_nonneg", sql`${t.capacity} is null or ${t.capacity} >= 0`)]);

/** Rol etkinlik bazlıdır: bir kullanıcı bir etkinlikte birden çok role sahip olabilir. */
export const eventRoleAssignments = pgTable("event_role_assignments", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id").notNull().references(() => events.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  role: eventRole("role").notNull(),
  assignedBy: uuid("assigned_by").references(() => users.id),
  createdAt: createdAt(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
}, (t) => [
  // Aynı etkinlikte aynı rol yalnızca bir kez aktif olabilir.
  uniqueIndex("era_active_uk").on(t.eventId, t.userId, t.role).where(sql`${t.revokedAt} is null`),
  index("era_user_idx").on(t.userId),
]);

/** Değişmez tema sürümleri; metin reveal_at'e kadar API'den çıkmaz. */
export const eventThemeVersions = pgTable("event_theme_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id").notNull().references(() => events.id),
  version: integer("version").notNull(),
  theme: jsonb("theme").notNull(),
  secretTheme: text("secret_theme"),
  revealAt: timestamp("reveal_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [
  uniqueIndex("etv_event_version_uk").on(t.eventId, t.version),
  check("etv_version_pos", sql`${t.version} > 0`),
]);

/** Yalnızca ekleme: güncelleme/silme migrasyondaki tetikleyiciyle engellenir. */
export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id").references(() => users.id),
  eventId: uuid("event_id").references(() => events.id),
  action: text("action").notNull(),
  targetType: text("target_type"),
  targetId: text("target_id"),
  meta: jsonb("meta"),
  createdAt: createdAt(),
}, (t) => [index("audit_event_idx").on(t.eventId, t.createdAt)]);

// ---- Better Auth tabloları (alan adları Better Auth modeliyle birebir) ----
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date());

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const accounts = pgTable("accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  password: text("password"),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [uniqueIndex("accounts_provider_uk").on(t.providerId, t.accountId), index("accounts_user_idx").on(t.userId)]);

/** Parola sıfırlama / doğrulama belirteçleri; Better Auth değeri hash'lenmiş saklar. */
export const verifications = pgTable("verifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("verifications_identifier_idx").on(t.identifier)]);

/** Hız sınırı sayaçları PostgreSQL'de (Redis yok). */
export const rateLimits = pgTable("rate_limits", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/** E-posta outbox: işi kuyruğa alan taraf satırı yazar, worker gönderir (F2'de tamamlanır). */
export const emailDeliveries = pgTable("email_deliveries", {
  id: uuid("id").primaryKey().defaultRandom(),
  to: text("to").notNull(),
  template: text("template").notNull(),
  payload: jsonb("payload").notNull(),
  status: text("status").notNull().default("pending"),
  attempts: integer("attempts").notNull().default(0),
  /** pending → sent | failed. Yeniden deneme zamanı ve kiralama (worker çökerse süre dolunca tekrar alınır). */
  nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).notNull().defaultNow(),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  lastError: text("last_error"),
  createdAt: createdAt(),
  sentAt: timestamp("sent_at", { withTimezone: true }),
}, (t) => [index("email_deliveries_status_idx").on(t.status, t.createdAt)]);

// ---- Başvuru (F2) ----
/** Değişmez form sürümleri: başvuru, gönderildiği sürüme bağlı kalır. */
export const applicationForms = pgTable("application_forms", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id").notNull().references(() => events.id),
  version: integer("version").notNull(),
  fields: jsonb("fields").notNull(),
  faculties: jsonb("faculties").notNull(),
  allowedEmailDomains: text("allowed_email_domains").array().notNull(),
  requireTranscript: boolean("require_transcript").notNull().default(false),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("app_forms_event_version_uk").on(t.eventId, t.version), check("app_forms_version_pos", sql`${t.version} > 0`)]);

export const applications = pgTable("applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id").notNull().references(() => events.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  formId: uuid("form_id").notNull().references(() => applicationForms.id),
  studentNo: text("student_no").notNull(),
  faculty: text("faculty").notNull(),
  department: text("department").notNull(),
  answers: jsonb("answers").notNull(),
  transcriptFileId: uuid("transcript_file_id").references(() => files.id),
  status: applicationStatus("status").notNull().default("draft"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  // Mükerrer başvuru veritabanı seviyesinde engellenir.
  uniqueIndex("applications_event_user_uk").on(t.eventId, t.userId),
  uniqueIndex("applications_event_student_uk").on(t.eventId, t.studentNo),
  index("applications_event_status_idx").on(t.eventId, t.status),
]);

/** Organizatör puanı (özel not dahil). Aday görmez; ayrı tabloda tutulur ki başvuru yanıtlarına sızmasın. */
export const applicationScores = pgTable("application_scores", {
  id: uuid("id").primaryKey().defaultRandom(),
  applicationId: uuid("application_id").notNull().references(() => applications.id),
  scorerId: uuid("scorer_id").notNull().references(() => users.id),
  score: integer("score").notNull(),
  /** Kriter bazında ham puanlar; `score` bunlardan sunucuda hesaplanır. */
  criteriaScores: jsonb("criteria_scores").$type<Record<string, number>>(),
  note: text("note"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  uniqueIndex("app_scores_uk").on(t.applicationId, t.scorerId),
  check("app_scores_range", sql`${t.score} between 0 and 100`),
]);

/**
 * Özel dosyalar (transkript vb.). Depolama anahtarı sunucuda üretilir (`transcripts/<event>/<id>`);
 * istemcinin verdiği ad yalnız görüntüleme içindir. Durum: pending_scan → clean | infected | failed.
 */
export const files = pgTable("files", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id").notNull().references(() => events.id),
  ownerId: uuid("owner_id").notNull().references(() => users.id),
  purpose: text("purpose").notNull(),
  storageKey: text("storage_key").notNull().unique(),
  displayName: text("display_name").notNull(),
  contentType: text("content_type").notNull(),
  size: integer("size").notNull(),
  sha256: text("sha256").notNull(),
  status: text("status").notNull().default("pending_scan"),
  scanSignature: text("scan_signature"),
  attempts: integer("attempts").notNull().default(0),
  nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).notNull().defaultNow(),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  lastError: text("last_error"),
  scannedAt: timestamp("scanned_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [
  check("files_status_chk", sql`${t.status} in ('pending_scan', 'clean', 'infected', 'failed')`),
  check("files_size_chk", sql`${t.size} > 0`),
  index("files_scan_idx").on(t.status, t.nextAttemptAt),
]);

/**
 * Kabul daveti: kabul edilen aday katılımını onaylar/reddeder. Belirteç yalnız SHA-256 hash olarak saklanır,
 * tek kullanımlıktır (used_at) ve süreli (expires_at). Süresi dolan onaysız davet kontenjanı serbest bırakır.
 */
export const admissionInvitations = pgTable("admission_invitations", {
  id: uuid("id").primaryKey().defaultRandom(),
  applicationId: uuid("application_id").notNull().unique().references(() => applications.id),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  response: text("response"),
  createdAt: createdAt(),
}, (t) => [check("invitation_response_chk", sql`${t.response} is null or ${t.response} in ('confirmed', 'declined')`)]);

// ---- Kamp (F3): eğitim takvimi + yoklama ----
export const trainings = pgTable("trainings", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id").notNull().references(() => events.id),
  title: text("title").notNull(),
  description: text("description"),
  location: text("location"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: createdAt(),
}, (t) => [check("trainings_time_chk", sql`${t.endsAt} > ${t.startsAt}`), index("trainings_event_idx").on(t.eventId, t.startsAt)]);

/** Eğitime atanan eğitmen/yardımcı eğitmen. Rol, etkinlikteki atamayla (event_role_assignments) ayrıca doğrulanır. */
export const trainingStaff = pgTable("training_staff", {
  id: uuid("id").primaryKey().defaultRandom(),
  trainingId: uuid("training_id").notNull().references(() => trainings.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("training_staff_uk").on(t.trainingId, t.userId)]);

/** Bir eğitim için yoklama oturumu. `secret` yalnız sunucuda kalır; QR/kod bundan HMAC ile türetilir. */
export const attendanceSessions = pgTable("attendance_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id").notNull().references(() => events.id),
  trainingId: uuid("training_id").notNull().references(() => trainings.id),
  openedBy: uuid("opened_by").notNull().references(() => users.id),
  secret: text("secret").notNull(),
  codeTtlSeconds: integer("code_ttl_seconds").notNull().default(45),
  openedAt: timestamp("opened_at", { withTimezone: true }).notNull().defaultNow(),
  closesAt: timestamp("closes_at", { withTimezone: true }).notNull(),
  closedAt: timestamp("closed_at", { withTimezone: true }),
}, (t) => [
  // Bir eğitimde aynı anda tek açık oturum.
  uniqueIndex("attendance_one_open_uk").on(t.trainingId).where(sql`${t.closedAt} is null`),
  check("attendance_ttl_chk", sql`${t.codeTtlSeconds} between 15 and 120`),
]);

export const attendanceRecords = pgTable("attendance_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").notNull().references(() => attendanceSessions.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  method: text("method").notNull(),
  /** Yalnız `present` devam sayılır. Elle değişikliğin gerekçesi ve önceki durumu `audit_log`'dadır. */
  status: text("status").notNull().default("present"),
  recordedBy: uuid("recorded_by").references(() => users.id),
  createdAt: createdAt(),
}, (t) => [
  // Mükerrer yoklama veritabanı seviyesinde engellenir.
  uniqueIndex("attendance_records_uk").on(t.sessionId, t.userId),
  check("attendance_method_chk", sql`${t.method} in ('qr', 'code', 'manual')`),
  check("attendance_status_chk", sql`${t.status} in ('present', 'absent', 'excused')`),
]);

// ---- Hakediş (F3): tarife + değişmez defter ----
/** Rol başına saatlik ücret (kuruş). Yalnız eklenir; güncel tarife son satırdır. Para birimi TRY. */
export const payrollTariffs = pgTable("payroll_tariffs", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id").notNull().references(() => events.id),
  role: eventRole("role").notNull(),
  rateMinor: integer("rate_minor").notNull(),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: createdAt(),
}, (t) => [check("tariff_role_chk", sql`${t.role} in ('trainer', 'assistant_trainer')`), check("tariff_rate_chk", sql`${t.rateMinor} >= 0`), index("tariff_event_role_idx").on(t.eventId, t.role, t.createdAt)]);

/**
 * Hakediş defteri — yalnız eklenir (tetikleyici UPDATE/DELETE'i yasaklar).
 * accrual: onaylanan süre × o günkü tarifenin anlık kopyası. correction: fark satırı (+/−), gerekçeli.
 * payment: ödeme (negatif tutar). Bakiye = tutarların toplamı.
 */
export const payrollLedger = pgTable("payroll_ledger", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id").notNull().references(() => events.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  trainingId: uuid("training_id").references(() => trainings.id),
  kind: text("kind").notNull(),
  role: eventRole("role"),
  minutes: integer("minutes").notNull().default(0),
  rateMinor: integer("rate_minor"),
  amountMinor: integer("amount_minor").notNull(),
  reason: text("reason"),
  createdBy: uuid("created_by").notNull().references(() => users.id),
  createdAt: createdAt(),
}, (t) => [
  check("ledger_kind_chk", sql`${t.kind} in ('accrual', 'correction', 'payment')`),
  check("ledger_shape_chk", sql`(${t.kind} = 'payment' and ${t.amountMinor} < 0 and ${t.trainingId} is null)
    or (${t.kind} in ('accrual', 'correction') and ${t.trainingId} is not null and ${t.rateMinor} is not null)`),
  check("ledger_correction_reason_chk", sql`${t.kind} <> 'correction' or length(${t.reason}) >= 5`),
  // Bir eğitim + kişi için tek hakediş satırı (kalan değişiklikler düzeltme satırıdır).
  uniqueIndex("ledger_one_accrual_uk").on(t.trainingId, t.userId).where(sql`${t.kind} = 'accrual'`),
  index("ledger_event_user_idx").on(t.eventId, t.userId, t.createdAt),
]);
