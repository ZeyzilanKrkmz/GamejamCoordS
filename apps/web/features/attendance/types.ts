/**
 * GEÇİCİ tipler (ui-profile B-6/B-11). Backend sözleşmesi yok. İstemci QR'ı çözüp yetki kararı VERMEZ:
 * ham değer sunucuya gider, sonuç sunucudan gelir. Başarı yalnız `success`/`duplicate` ile gösterilir.
 */
export type JoinOutcome =
  | { kind: "success"; at: string; sessionName: string }
  | { kind: "duplicate"; firstAt: string }
  | { kind: "expired" }
  | { kind: "wrong_session" }
  | { kind: "invalid" }
  /** Oturum kapanmış veya yoklama aşaması değil. */
  | { kind: "closed" }
  /** Eğitmen bu oturumdaki durumu elle belirledi; kodla değişmez. */
  | { kind: "overridden" }
  | { kind: "rate_limited" }
  /** Sunucuya ulaşılamadı / sözleşme bağlı değil: kayıt ALINMIŞ SAYILMAZ. */
  | { kind: "unavailable"; correlationId?: string };

export type JoinSubmit = (rawValue: string) => Promise<JoinOutcome>;

export type AttendanceQuick =
  | { state: "closed"; nextSession?: { name: string; at: string } }
  | { state: "active"; sessionName: string }
  | { state: "joined"; sessionName: string; at: string };

/** `open`: oturum hâlâ açık ve henüz katılmadın. */
export type SessionStatus = "present" | "absent" | "excused" | "upcoming" | "open";
export interface SessionRecord { id: string; name: string; at: string; status: SessionStatus }

export interface ParticipantAttendanceData {
  attended: number; total: number; ratePercent: number | null; /* sunucu yüzdesi; oturum yoksa null */
  sessions: SessionRecord[];
}

export interface Attendee { userId: string; name: string; status: "present" | "absent" | "excused"; at?: string; locked?: boolean }

export interface InstructorSessionData {
  sessionName: string;
  status: "open" | "closed";
  /** Dönen, imzalı QR değeri ve sunucunun verdiği bitiş zamanı (ISO). */
  qr: { value: string; expiresAt: string; code?: string } | null;
  presentCount: number; expectedCount: number;
  attendees: Attendee[];
}

export interface ManualChange { userId: string; to: "present" | "absent" | "excused"; reason: string }
export type MutationResult = { ok: true } | { ok: false; message?: string; correlationId?: string };

export interface InstructorPageData {
  /** Bu kişinin yönetebildiği açık oturumlar. */
  sessions: { sessionId: string; title: string }[];
  /** Oturum açılabilecek (açık oturumu olmayan) eğitimler. */
  trainings: { id: string; title: string; startsAt: string }[];
  selectedId: string | null;
  session: InstructorSessionData | null;
}

export type PollResult = { status: "ready"; data: InstructorSessionData } | { status: "closed" } | { status: "unavailable" };
