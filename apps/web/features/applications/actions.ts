"use server";

import { FormResponse, Slug, type ScoringCriterion } from "@baun/contracts";
import { revalidatePath } from "next/cache";
import { apiGet, apiSend, type ApiResponse } from "@/lib/api";
import { hasApi, isOfflineDemo } from "@/lib/demo-mode";
import { toApplicationInput, toFieldErrors, TRANSCRIPT_MAX_BYTES } from "./mapping";
import type { ConfirmResult, DecideResult, DecisionAction, FormValues, SaveResult, SubmitResult } from "./types";

/** Sunucu eylemi argümanı istemciden gelir; yol parçasına girmeden doğrulanır. */
const eventPath = (slug: string): string | null => {
  const parsed = Slug.safeParse(slug);
  return hasApi() && parsed.success ? parsed.data : null;
};

async function writeApplication(slug: string, values: FormValues, submit: boolean): Promise<ApiResponse | null> {
  if (isOfflineDemo()) return { status: 200 } as ApiResponse;
  const safe = eventPath(slug);
  if (!safe) return null;
  const formRes = await apiGet(`/public/events/${safe}/form`);
  const form = formRes.kind === "ok" ? FormResponse.safeParse(formRes.data) : null;
  if (!form?.success) return null;
  return apiSend("PUT", `/events/${safe}/application`, toApplicationInput(values, form.data.fields.map((f) => f.key), submit));
}

export async function saveDraft(slug: string, values: FormValues): Promise<SaveResult> {
  const res = await writeApplication(slug, values, false);
  if (res?.status === 200) return { ok: true, savedAt: new Date().toISOString() };
  if (res?.status === 400) return { ok: false, message: "Taslak için öğrenci numarası (4-20 harf/rakam), fakülte ve bölüm gerekli." };
  return { ok: false, message: res?.status === 409 ? res.body?.message : undefined };
}

export async function submitApplication(slug: string, values: FormValues, _formVersionId: string): Promise<SubmitResult> {
  const res = await writeApplication(slug, values, true);
  if (res?.status === 200) return { ok: true };
  if (res?.status === 400 && res.body?.details) return { ok: false, kind: "validation", fieldErrors: toFieldErrors(res.body.details) };
  if (res?.status === 423) return { ok: false, kind: "locked" };
  return { ok: false, kind: "error", message: res?.status === 409 ? res.body?.message : undefined };
}

export async function uploadTranscript(slug: string, data: FormData): Promise<{ ok: true; scan: "pending" | "clean" | "rejected"; reason?: string } | { ok: false; message?: string }> {
  if (isOfflineDemo()) return { ok: true, scan: "clean" };
  const safe = eventPath(slug);
  const file = data.get("file");
  if (!safe || !(file instanceof File) || file.size > TRANSCRIPT_MAX_BYTES) return { ok: false };
  const body = new FormData();
  body.set("file", file, file.name);
  const res = await apiSend("POST", `/events/${safe}/application/transcript`, body);
  if (res.status === 201) return { ok: true, scan: "pending" };
  // 4xx mesajları API'de kullanıcıya gösterilmek üzere yazılır.
  return { ok: false, message: res.status >= 400 && res.status < 500 ? res.body?.message : undefined };
}

/** Kabul onayı yalnız e-postadaki davet bağlantısıyla yapılır (/aktivasyon/[token]); panelden uç yok. */
export async function confirmAdmission(): Promise<ConfirmResult> {
  return isOfflineDemo() ? { ok: true } : { ok: false, kind: "error" };
}

// ---- Organizatör: değerlendirme ve seçim ayarları ----
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const refresh = () => revalidatePath("/panel/[eventSlug]", "layout");
/** 4xx gövdesindeki mesaj kullanıcıya gösterilmek üzere yazılır. */
const reason = (res: ApiResponse) => (res.status >= 400 && res.status < 500 ? res.body?.message : undefined);

export async function openTranscriptUrl(slug: string, candidateId: string): Promise<{ url: string } | { error: true }> {
  if (isOfflineDemo()) return { url: "/demo/ornek-transkript.txt" };
  const safe = eventPath(slug);
  if (!safe || !UUID.test(candidateId)) return { error: true };
  const res = await apiGet(`/events/${safe}/applications/${candidateId}/transcript`);
  const url = res.kind === "ok" ? (res.data as { url?: unknown }).url : null;
  return typeof url === "string" ? { url } : { error: true };
}

export async function saveScores(slug: string, candidateId: string, scores: Record<string, number>, note: string): Promise<{ ok: boolean; message?: string }> {
  if (isOfflineDemo()) return { ok: true };
  const safe = eventPath(slug);
  if (!safe || !UUID.test(candidateId)) return { ok: false };
  const res = await apiSend("PUT", `/events/${safe}/applications/${candidateId}/score`, { scores, note: note || undefined });
  if (res.status !== 200) return { ok: false, message: reason(res) };
  refresh();
  return { ok: true };
}

const DECISIONS: Record<DecisionAction, "accept" | "waitlist" | "reject"> = { primary: "accept", waitlist: "waitlist", rejected: "reject" };

export async function decideCandidate(slug: string, candidateId: string, action: DecisionAction, why?: string): Promise<DecideResult> {
  if (isOfflineDemo()) return { ok: true };
  const safe = eventPath(slug);
  if (!safe || !UUID.test(candidateId) || !(action in DECISIONS)) return { ok: false, kind: "error" };
  const res = await apiSend("POST", `/events/${safe}/applications/${candidateId}/decision`, { decision: DECISIONS[action], reason: why || undefined });
  if (res.status === 200) { refresh(); return { ok: true }; }
  if (res.body?.code === "quota_full") return { ok: false, kind: "quota_full" };
  return { ok: false, kind: "error", message: reason(res) };
}

export type SettingsResult = { ok: true } | { ok: false; message: string };
const NOT_SAVED = "İşlem tamamlanmadı. Değişikliklerin kaydedilmiş sayılmıyor. Tekrar dene.";

async function putSettings(slug: string, path: "settings" | "criteria", body: unknown): Promise<SettingsResult> {
  if (isOfflineDemo()) return { ok: true };
  const safe = eventPath(slug);
  if (!safe) return { ok: false, message: NOT_SAVED };
  const res = await apiSend("PUT", `/events/${safe}/${path}`, body);
  if (res.status !== 200) return { ok: false, message: reason(res) ?? NOT_SAVED };
  refresh();
  return { ok: true };
}

export async function saveSelectionSettings(slug: string, capacity: number, priorRejectionBonus: number): Promise<SettingsResult> {
  return putSettings(slug, "settings", { capacity, priorRejectionBonus });
}
export async function saveCriteria(slug: string, criteria: ScoringCriterion[]): Promise<SettingsResult> {
  return putSettings(slug, "criteria", { criteria });
}
