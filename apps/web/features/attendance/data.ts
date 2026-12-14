import { demoSession } from "@/features/demo/staff";
import { DEMO_ATTENDANCE } from "@/features/demo/participant";
import type { LifecycleStage, RoleKey } from "@/features/event-shell/types";
import { apiGet } from "@/lib/api";
import { hasApi, isDemoMode } from "@/lib/demo-mode";
import type { z } from "zod";
import { ActiveResponse, CodeResponse, OpenSessionsResponse, RecordsResponse, SummaryResponse, toInstructorSession, toParticipantData, toParticipantQuick, toStaffQuick } from "./mapping";
import type { AttendanceQuick, InstructorPageData, InstructorSessionData, ParticipantAttendanceData } from "./types";

export type AttendanceResult<T> = { status: "ready"; data: T } | { status: "unavailable" };

const unavailable = { status: "unavailable" } as const;

/** Okunamayan veya şemaya uymayan yanıt `null`: ekran veri uydurmaz. */
async function read<T>(eventSlug: string, path: string, schema: z.ZodType<T>): Promise<T | null> {
  const res = await apiGet(`/events/${encodeURIComponent(eventSlug)}/attendance/${path}`);
  if (res.kind !== "ok") return null;
  const parsed = schema.safeParse(res.data);
  return parsed.success ? parsed.data : null;
}

/** Üst bardaki hızlı eylem özeti. API yalnız kamp aşamasında yoklama alır; okunamazsa eylem gösterilmez. */
export async function loadQuickState(eventSlug: string, role: RoleKey, stage: LifecycleStage): Promise<AttendanceQuick | undefined> {
  if (stage !== "camp") return undefined;
  if (role === "participant") {
    const active = await read(eventSlug, "active", ActiveResponse);
    return active ? toParticipantQuick(active) : undefined;
  }
  if (role === "instructor" || role === "assistant_instructor" || role === "organizer") {
    const open = await read(eventSlug, "open-sessions", OpenSessionsResponse);
    return open ? toStaffQuick(open) : undefined;
  }
  return undefined;
}

export async function loadParticipantAttendance(eventSlug: string): Promise<AttendanceResult<ParticipantAttendanceData>> {
  if (!hasApi()) return isDemoMode() ? { status: "ready", data: DEMO_ATTENDANCE } : unavailable;
  const [summary, active] = await Promise.all([read(eventSlug, "me", SummaryResponse), read(eventSlug, "active", ActiveResponse)]);
  if (!summary || !active) return unavailable;
  return { status: "ready", data: toParticipantData(summary, new Set(active.sessions.map((s) => s.sessionId))) };
}

/** `readOnly` (organizatör izleme) görünümünde dönen kod hiç istenmez, sayfaya da girmez. */
export async function loadSessionDetail(eventSlug: string, sessionId: string, title: string, readOnly: boolean): Promise<InstructorSessionData | null> {
  const id = encodeURIComponent(sessionId);
  const [records, code] = await Promise.all([
    read(eventSlug, `${id}/records`, RecordsResponse),
    readOnly ? null : read(eventSlug, `${id}/code`, CodeResponse),
  ]);
  if (!records || (!readOnly && !code)) return null;
  return toInstructorSession(title, code, records, Date.now());
}

export async function loadInstructorPage(eventSlug: string, requestedId: string | undefined, readOnly: boolean): Promise<AttendanceResult<InstructorPageData>> {
  if (!hasApi()) {
    if (!isDemoMode()) return unavailable;
    return { status: "ready", data: { sessions: [], trainings: [], selectedId: "demo", session: demoSession() } };
  }
  const open = await read(eventSlug, "open-sessions", OpenSessionsResponse);
  if (!open) return unavailable;
  const selected = open.sessions.find((s) => s.sessionId === requestedId) ?? open.sessions[0];
  const session = selected ? await loadSessionDetail(eventSlug, selected.sessionId, selected.title, readOnly) : null;
  if (selected && !session) return unavailable;
  const openTrainings = new Set(open.sessions.map((s) => s.trainingId));
  return {
    status: "ready",
    data: {
      sessions: open.sessions.map((s) => ({ sessionId: s.sessionId, title: s.title })),
      trainings: open.trainings.filter((t) => !openTrainings.has(t.id)),
      selectedId: selected?.sessionId ?? null,
      session,
    },
  };
}
