import { DEMO_SUBMISSION } from "@/features/demo/participant";
import { isDemoMode } from "@/lib/demo-mode";
import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { SubmissionOverview } from "./types";

/** SÖZLEŞME BEKLİYOR. Bilerek veri uydurmaz. */
export async function loadSubmission(_eventSlug: string): Promise<Result<SubmissionOverview>> {
  return isDemoMode() ? { status: "ready", data: DEMO_SUBMISSION } : unavailable();
}
