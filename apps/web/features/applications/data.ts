import type { ApplicantStatus, Candidate, Criterion, FormVersion } from "./types";

export type Result<T> = { status: "ready"; data: T } | { status: "unavailable" };

/** SÖZLEŞME BEKLİYOR (B-6/B-16). Bilerek veri uydurmaz. */
export async function loadFormVersion(_eventSlug: string): Promise<Result<{ form: FormVersion; editableUntil?: string }>> {
  return { status: "unavailable" };
}
export async function loadApplicantStatus(_eventSlug: string): Promise<Result<ApplicantStatus>> {
  return { status: "unavailable" };
}
export async function loadCandidates(_eventSlug: string): Promise<Result<{ candidates: Candidate[]; criteria: Criterion[] }>> {
  return { status: "unavailable" };
}
