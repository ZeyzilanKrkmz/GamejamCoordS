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
  /** Sunucuya ulaşılamadı / sözleşme bağlı değil: kayıt ALINMIŞ SAYILMAZ. */
  | { kind: "unavailable"; correlationId?: string };

export type JoinSubmit = (rawValue: string) => Promise<JoinOutcome>;

export type AttendanceQuick =
  | { state: "closed"; nextSession?: { name: string; at: string } }
  | { state: "active"; sessionName: string }
  | { state: "joined"; sessionName: string; at: string };

export type SessionStatus = "present" | "absent" | "excused" | "upcoming";
export interface SessionRecord { id: string; name: string; at: string; status: SessionStatus }

export interface ParticipantAttendanceData {
  attended: number; total: number; ratePercent: number; /* sunucu yüzdesi */
  sessions: SessionRecord[];
}

export interface Attendee { userId: string; name: string; status: "present" | "absent" | "excused"; at?: string; locked?: boolean }

export interface InstructorSessionData {
  sessionName: string;
  status: "open" | "closed";
  /** Dönen, imzalı QR değeri ve sunucunun verdiği bitiş zamanı (ISO). */
  qr: { value: string; expiresAt: string } | null;
  presentCount: number; expectedCount: number;
  attendees: Attendee[];
}

export interface ManualChange { userId: string; to: "present" | "absent" | "excused"; reason: string }
export type MutationResult = { ok: true } | { ok: false; message?: string; correlationId?: string };
