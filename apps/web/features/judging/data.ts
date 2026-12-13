import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { Assignment, ScoreSheet } from "./types";

/** SÖZLEŞME BEKLİYOR. Bilerek veri uydurmaz. */
export async function loadAssignments(_eventSlug: string): Promise<Result<Assignment[]>> { return unavailable(); }
export async function loadScoreSheet(_eventSlug: string, _assignmentId: string): Promise<Result<ScoreSheet>> { return unavailable(); }
