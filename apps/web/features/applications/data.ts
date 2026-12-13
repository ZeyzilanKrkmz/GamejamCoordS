import { DEMO_APPLICANT_STATUS, DEMO_CANDIDATES, DEMO_FORM } from "@/features/demo/staff";
import { isDemoMode } from "@/lib/demo-mode";
import type { ApplicantStatus, Candidate, Criterion, FormVersion } from "./types";

export type Result<T> = { status: "ready"; data: T } | { status: "unavailable" };

/** SÖZLEŞME BEKLİYOR (B-6/B-16). Bilerek veri uydurmaz. */
export async function loadFormVersion(_eventSlug: string): Promise<Result<{ form: FormVersion; editableUntil?: string }>> {
  return isDemoMode() ? { status: "ready", data: { form: DEMO_FORM } } : { status: "unavailable" };
}
export async function loadApplicantStatus(_eventSlug: string): Promise<Result<ApplicantStatus>> {
  return isDemoMode() ? { status: "ready", data: DEMO_APPLICANT_STATUS } : { status: "unavailable" };
}
export async function loadCandidates(_eventSlug: string): Promise<Result<{ candidates: Candidate[]; criteria: Criterion[] }>> {
  return isDemoMode() ? { status: "ready", data: DEMO_CANDIDATES } : { status: "unavailable" };
}
