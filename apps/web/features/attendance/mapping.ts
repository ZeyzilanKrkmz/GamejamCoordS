import { AttendanceStatus } from "@baun/contracts";
import { z } from "zod";
import type { AttendanceQuick, Attendee, InstructorSessionData, JoinOutcome, MutationResult, ParticipantAttendanceData } from "./types";

/** API yanıtları ile görünüm tipleri arasındaki tek çeviri noktası (saf fonksiyonlar). */
export const ActiveResponse = z.object({
  sessions: z.array(z.object({ sessionId: z.string(), title: z.string(), joinedAt: z.string().nullable() })),
  next: z.object({ title: z.string(), startsAt: z.string() }).nullable(),
});
export type ActiveResponse = z.infer<typeof ActiveResponse>;

export const OpenSessionsResponse = z.object({
  sessions: z.array(z.object({ sessionId: z.string(), trainingId: z.string(), title: z.string(), closesAt: z.string(), presentCount: z.number(), expectedCount: z.number() })),
  trainings: z.array(z.object({ id: z.string(), title: z.string(), startsAt: z.string() })),
});
export type OpenSessionsResponse = z.infer<typeof OpenSessionsResponse>;

export const SummaryResponse = z.object({
  total: z.number(), attended: z.number(), percent: z.number().nullable(),
  sessions: z.array(z.object({ sessionId: z.string(), training: z.string(), openedAt: z.string(), status: AttendanceStatus.nullable() })),
});
export type SummaryResponse = z.infer<typeof SummaryResponse>;

export const CodeResponse = z.object({ qr: z.string(), code: z.string(), expiresInSeconds: z.number() });
export type CodeResponse = z.infer<typeof CodeResponse>;

export const RecordsResponse = z.object({
  records: z.array(z.object({ userId: z.string(), name: z.string(), method: z.string(), status: AttendanceStatus, at: z.string() })),
  absent: z.array(z.object({ userId: z.string(), name: z.string() })),
});
export type RecordsResponse = z.infer<typeof RecordsResponse>;

export function toParticipantQuick({ sessions, next }: ActiveResponse): AttendanceQuick {
  const pending = sessions.find((s) => s.joinedAt === null);
  if (pending) return { state: "active", sessionName: pending.title };
  const joined = sessions[0];
  if (joined) return { state: "joined", sessionName: joined.title, at: joined.joinedAt! };
  return next ? { state: "closed", nextSession: { name: next.title, at: next.startsAt } } : { state: "closed" };
}

export function toStaffQuick({ sessions }: OpenSessionsResponse): AttendanceQuick {
  return sessions[0] ? { state: "active", sessionName: sessions[0].title } : { state: "closed" };
}

export function toParticipantData(summary: SummaryResponse, openIds: ReadonlySet<string>): ParticipantAttendanceData {
  return {
    attended: summary.attended, total: summary.total, ratePercent: summary.percent,
    sessions: summary.sessions
      .map((s) => ({ id: s.sessionId, name: s.training, at: s.openedAt, status: s.status ?? (openIds.has(s.sessionId) ? "open" as const : "absent" as const) }))
      .sort((a, b) => b.at.localeCompare(a.at)),
  };
}

export function toInstructorSession(sessionName: string, code: CodeResponse | null, { records, absent }: RecordsResponse, nowMs: number): InstructorSessionData {
  const attendees: Attendee[] = [
    ...records.map((r) => (r.status === "present" ? { userId: r.userId, name: r.name, status: r.status, at: r.at } : { userId: r.userId, name: r.name, status: r.status })),
    ...absent.map((a) => ({ userId: a.userId, name: a.name, status: "absent" as const })),
  ].sort((a, b) => a.name.localeCompare(b.name, "tr"));
  return {
    sessionName, status: "open",
    qr: code && { value: code.qr, code: code.code, expiresAt: new Date(nowMs + code.expiresInSeconds * 1000).toISOString() },
    presentCount: records.filter((r) => r.status === "present").length, expectedCount: attendees.length, attendees,
  };
}

interface Reply { status: number; body: Record<string, unknown> | null }

/** Başarı yalnız sunucunun 201/409-mükerrer kararıyla; tanınmayan her yanıt "alınmadı" sayılır. */
export function toJoinOutcome({ status, body }: Reply): JoinOutcome {
  const text = (k: string) => (typeof body?.[k] === "string" ? (body[k] as string) : undefined);
  const code = text("code");
  if (status === 201) {
    const sessionName = text("sessionName"), at = text("at");
    return sessionName && at ? { kind: "success", sessionName, at } : { kind: "unavailable" };
  }
  if (status === 409 && code === "already_checked_in") {
    const firstAt = text("firstAt");
    return firstAt ? { kind: "duplicate", firstAt } : { kind: "unavailable" };
  }
  if (status === 409 && code === "code_expired") return { kind: "expired" };
  if (status === 409 && code === "status_overridden") return { kind: "overridden" };
  if (status === 409 && (code === "session_closed" || code === "wrong_phase")) return { kind: "closed" };
  if (status === 400) return { kind: "invalid" };
  if (status === 429) return { kind: "rate_limited" };
  return { kind: "unavailable" };
}

/** 4xx mesajları API'de kullanıcıya gösterilmek üzere yazılır. */
export function toMutationResult({ status, body }: Reply): MutationResult {
  if (status >= 200 && status < 300) return { ok: true };
  const message = status >= 400 && status < 500 && typeof body?.message === "string" ? body.message : undefined;
  return { ok: false, message };
}
