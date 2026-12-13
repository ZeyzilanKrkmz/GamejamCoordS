"use server";

import type { ConfirmResult, DecideResult, DecisionAction, FormValues, SaveResult, SubmitResult } from "./types";

/**
 * SÖZLEŞME BEKLİYOR (B-6/B-16). Gerçek uygulamada burada oturum çerezi ile `/api/v1` çağrılır.
 * Bağlanana kadar HİÇBİR eylem başarı döndürmez: kullanıcı "kayıt alınmadı" görür (sahte başarı yok).
 */
export async function saveDraft(_values: FormValues): Promise<SaveResult> { return { ok: false }; }
export async function submitApplication(_values: FormValues, _formVersionId: string): Promise<SubmitResult> { return { ok: false, kind: "error" }; }
export async function uploadTranscript(_data: FormData): Promise<{ ok: true; scan: "pending" | "clean" | "rejected"; reason?: string } | { ok: false }> { return { ok: false }; }
export async function confirmAdmission(): Promise<ConfirmResult> { return { ok: false, kind: "error" }; }
export async function openTranscriptUrl(_candidateId: string): Promise<{ url: string } | { error: true }> { return { error: true }; }
export async function saveScores(_candidateId: string, _scores: Record<string, number>, _note: string): Promise<{ ok: boolean }> { return { ok: false }; }
export async function decideCandidate(_candidateId: string, _action: DecisionAction, _reason?: string): Promise<DecideResult> { return { ok: false, kind: "error" }; }
