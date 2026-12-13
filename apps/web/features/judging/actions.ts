"use server";

import type { DraftResult, PreviewResult, SubmitScoreResult } from "./types";

/** SÖZLEŞME BEKLİYOR. Bağlanana kadar hiçbir eylem başarı döndürmez. */
export async function saveDraftScores(_assignmentId: string, _scores: Record<string, number>, _comment: string): Promise<DraftResult> { return { ok: false }; }
export async function submitScores(_assignmentId: string, _scores: Record<string, number>, _comment: string): Promise<SubmitScoreResult> { return { ok: false, kind: "error" }; }
export async function requestGamePreview(_assignmentId: string): Promise<PreviewResult> { return { error: true }; }
