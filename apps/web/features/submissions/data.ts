import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { SubmissionOverview } from "./types";

/** SÖZLEŞME BEKLİYOR. Bilerek veri uydurmaz. */
export async function loadSubmission(_eventSlug: string): Promise<Result<SubmissionOverview>> { return unavailable(); }
