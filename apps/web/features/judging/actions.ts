"use server";

import { isOfflineDemo } from "@/lib/demo-mode";
import type { DraftResult, PreviewResult, SubmitScoreResult } from "./types";

/** SÖZLEŞME BEKLİYOR. Bağlanana kadar hiçbir eylem başarı döndürmez (API'siz demo hariç). */
export async function saveDraftScores(_assignmentId: string, _scores: Record<string, number>, _comment: string): Promise<DraftResult> {
  return isOfflineDemo() ? { ok: true, savedAt: new Date().toISOString() } : { ok: false };
}
export async function submitScores(_assignmentId: string, _scores: Record<string, number>, _comment: string): Promise<SubmitScoreResult> {
  return isOfflineDemo() ? { ok: true } : { ok: false, kind: "error" };
}
export async function requestGamePreview(_assignmentId: string): Promise<PreviewResult> {
  return isOfflineDemo() ? { url: "/demo/ornek-oyun.html" } : { error: true };
}
