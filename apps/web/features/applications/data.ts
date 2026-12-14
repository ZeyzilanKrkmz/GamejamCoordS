import { FormResponse } from "@baun/contracts";
import { DEMO_APPLICANT_STATUS, DEMO_CANDIDATES, DEMO_FORM, DEMO_SELECTION } from "@/features/demo/staff";
import { apiGet } from "@/lib/api";
import { hasApi, isDemoMode } from "@/lib/demo-mode";
import { toApplicantStatus, toFormValues, toFormVersion, type MyApplication } from "./mapping";
import { toReview, type SelectionResponse } from "./review-mapping";
import type { ApplicantStatus, Candidate, Criterion, FormValues, FormVersion } from "./types";

export type Result<T> = { status: "ready"; data: T } | { status: "unavailable" };

export interface ApplicationPageData {
  form: FormVersion;
  initialValues: FormValues;
  transcript: MyApplication["transcript"];
  editableUntil?: string;
}

export type ApplicationPageResult =
  | { status: "ready"; data: ApplicationPageData }
  /** Başvuru dönemi kapalı ya da form yayımlanmamış (API ikisini bilerek ayırmaz). */
  | { status: "closed" }
  /** Başvuru değerlendirildi; artık düzenlenemez. */
  | { status: "locked" }
  | { status: "unavailable" };

/** `null` = henüz başvuru yok; `undefined` = okunamadı. */
async function fetchMine(eventSlug: string): Promise<MyApplication | null | undefined> {
  const res = await apiGet(`/events/${encodeURIComponent(eventSlug)}/application`);
  if (res.kind !== "ok") return undefined;
  // API başvuru yokken boş gövde döner.
  return (res.data as MyApplication | null) || null;
}

export async function loadApplicationPage(eventSlug: string): Promise<ApplicationPageResult> {
  if (!hasApi()) {
    return isDemoMode() ? { status: "ready", data: { form: DEMO_FORM, initialValues: {}, transcript: null } } : { status: "unavailable" };
  }
  const [mine, formRes] = await Promise.all([fetchMine(eventSlug), apiGet(`/public/events/${encodeURIComponent(eventSlug)}/form`)]);
  if (mine === undefined) return { status: "unavailable" };
  if (mine && mine.status !== "draft" && mine.status !== "submitted") return { status: "locked" };
  if (formRes.kind === "forbidden") return { status: "closed" };
  if (formRes.kind !== "ok") return { status: "unavailable" };
  const form = FormResponse.safeParse(formRes.data);
  if (!form.success) return { status: "unavailable" };
  return { status: "ready", data: { form: toFormVersion(form.data), initialValues: toFormValues(mine), transcript: mine?.transcript ?? null } };
}

export async function loadApplicantStatus(eventSlug: string): Promise<Result<ApplicantStatus>> {
  if (!hasApi()) return isDemoMode() ? { status: "ready", data: DEMO_APPLICANT_STATUS } : { status: "unavailable" };
  const mine = await fetchMine(eventSlug);
  return mine === undefined ? { status: "unavailable" } : { status: "ready", data: toApplicantStatus(mine) };
}

/** Organizatör: ayarlar, kriterler ve sıralı adaylar (yetki API'dedir). */
export async function loadSelection(eventSlug: string): Promise<Result<SelectionResponse>> {
  if (!hasApi()) return isDemoMode() ? { status: "ready", data: DEMO_SELECTION } : { status: "unavailable" };
  const res = await apiGet(`/events/${encodeURIComponent(eventSlug)}/selection`);
  return res.kind === "ok" ? { status: "ready", data: res.data as SelectionResponse } : { status: "unavailable" };
}

export async function loadCandidates(eventSlug: string): Promise<Result<{ candidates: Candidate[]; criteria: Criterion[] }>> {
  if (!hasApi()) return isDemoMode() ? { status: "ready", data: DEMO_CANDIDATES } : { status: "unavailable" };
  const r = await loadSelection(eventSlug);
  return r.status === "ready" ? { status: "ready", data: toReview(r.data) } : r;
}
