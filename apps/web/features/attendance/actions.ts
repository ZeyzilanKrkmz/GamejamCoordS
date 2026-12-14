"use server";

import { ManualAttendanceInput, Slug } from "@baun/contracts";
import { refresh } from "next/cache";
import { z } from "zod";
import { apiGet, apiSend } from "@/lib/api";
import { hasApi, isOfflineDemo } from "@/lib/demo-mode";
import { demoSession } from "@/features/demo/staff";
import { loadSessionDetail } from "./data";
import { OpenSessionsResponse, toJoinOutcome, toMutationResult } from "./mapping";
import type { JoinOutcome, ManualChange, MutationResult, PollResult } from "./types";

/** Sunucu eylemi argümanı istemciden gelir; yol parçasına girmeden doğrulanır. */
const eventPath = (slug: string): string | null => {
  const parsed = Slug.safeParse(slug);
  return hasApi() && parsed.success ? `/events/${parsed.data}` : null;
};
const isId = (v: string) => z.uuid().safeParse(v).success;

/** Karar sunucuda: ham QR/kod gönderilir, API yoksa HİÇBİR ZAMAN başarı dönmez. */
export async function joinAttendance(eventSlug: string, rawValue: string): Promise<JoinOutcome> {
  if (isOfflineDemo()) return { kind: "success", at: new Date().toISOString(), sessionName: "Unity Temelleri, Oturum 4" };
  const base = eventPath(eventSlug);
  if (!base) return { kind: "unavailable" };
  const outcome = toJoinOutcome(await apiSend("POST", `${base}/attendance/checkin`, { code: rawValue }));
  if (outcome.kind === "success" || outcome.kind === "duplicate") refresh();
  return outcome;
}

async function mutate(path: string | null, body?: unknown): Promise<MutationResult> {
  if (isOfflineDemo()) return { ok: true };
  if (!path) return { ok: false };
  return toMutationResult(await apiSend("POST", path, body));
}

export async function openAttendance(eventSlug: string, trainingId: string, durationMinutes: number): Promise<MutationResult> {
  const base = eventPath(eventSlug);
  const result = await mutate(base && isId(trainingId) ? `${base}/trainings/${trainingId}/attendance/open` : null, { durationMinutes });
  if (result.ok) refresh();
  return result;
}

export async function closeAttendance(eventSlug: string, sessionId: string): Promise<MutationResult> {
  const base = eventPath(eventSlug);
  const result = await mutate(base && isId(sessionId) ? `${base}/attendance/${sessionId}/close` : null);
  if (result.ok) refresh();
  return result;
}

/** Gerekçeli elle değişiklik; denetim kaydını API yazar. Ekran sonucu hemen yoklayarak günceller. */
export async function changeAttendance(eventSlug: string, sessionId: string, change: ManualChange): Promise<MutationResult> {
  if (isOfflineDemo()) return { ok: true };
  const base = eventPath(eventSlug);
  const input = ManualAttendanceInput.safeParse({ userId: change.userId, status: change.to, reason: change.reason });
  return mutate(base && isId(sessionId) && input.success ? `${base}/attendance/${sessionId}/manual` : null, input.data);
}

/** Dönen kod ve canlı sayı. Yetki her çağrıda API'dedir; `readOnly` yalnız kodun istenmemesini sağlar. */
export async function pollAttendance(eventSlug: string, sessionId: string, readOnly: boolean): Promise<PollResult> {
  if (isOfflineDemo()) return { status: "ready", data: demoSession() };
  const base = eventPath(eventSlug);
  if (!base || !isId(sessionId)) return { status: "unavailable" };
  const res = await apiGet(`${base}/attendance/open-sessions`);
  const open = res.kind === "ok" ? OpenSessionsResponse.safeParse(res.data) : null;
  if (!open?.success) return { status: "unavailable" };
  const session = open.data.sessions.find((s) => s.sessionId === sessionId);
  if (!session) return { status: "closed" };
  const data = await loadSessionDetail(eventSlug, sessionId, session.title, readOnly);
  return data ? { status: "ready", data } : { status: "unavailable" };
}
