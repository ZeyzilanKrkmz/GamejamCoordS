import type { InstructorSessionData, ParticipantAttendanceData } from "./types";

export type AttendanceResult<T> = { status: "ready"; data: T } | { status: "unavailable" };

/** SÖZLEŞME BEKLİYOR (B-11). Bilerek veri uydurmaz. */
export async function loadParticipantAttendance(_eventSlug: string): Promise<AttendanceResult<ParticipantAttendanceData>> {
  return { status: "unavailable" };
}
export async function loadInstructorSession(_eventSlug: string): Promise<AttendanceResult<InstructorSessionData>> {
  return { status: "unavailable" };
}
