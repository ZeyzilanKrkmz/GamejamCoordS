import { DEMO_ASSIGNMENTS, demoScoreSheet } from "@/features/demo/staff";
import { isDemoMode } from "@/lib/demo-mode";
import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { Assignment, ScoreSheet } from "./types";

/** SÖZLEŞME BEKLİYOR. Bilerek veri uydurmaz. */
export async function loadAssignments(_eventSlug: string): Promise<Result<Assignment[]>> {
  return isDemoMode() ? { status: "ready", data: DEMO_ASSIGNMENTS } : unavailable();
}
export async function loadScoreSheet(_eventSlug: string, assignmentId: string): Promise<Result<ScoreSheet>> {
  return isDemoMode() ? { status: "ready", data: demoScoreSheet(assignmentId) } : unavailable();
}
