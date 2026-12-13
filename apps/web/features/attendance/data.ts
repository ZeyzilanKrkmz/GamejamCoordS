import { demoSession } from "@/features/demo/staff";
import { DEMO_ATTENDANCE } from "@/features/demo/participant";
import { isDemoMode } from "@/lib/demo-mode";
import type { InstructorSessionData, ParticipantAttendanceData } from "./types";

export type AttendanceResult<T> = { status: "ready"; data: T } | { status: "unavailable" };

/** SÖZLEŞME BEKLİYOR (B-11). Bilerek veri uydurmaz. */
export async function loadParticipantAttendance(_eventSlug: string): Promise<AttendanceResult<ParticipantAttendanceData>> {
  return isDemoMode() ? { status: "ready", data: DEMO_ATTENDANCE } : { status: "unavailable" };
}
export async function loadInstructorSession(_eventSlug: string): Promise<AttendanceResult<InstructorSessionData>> {
  return isDemoMode() ? { status: "ready", data: demoSession() } : { status: "unavailable" };
}
