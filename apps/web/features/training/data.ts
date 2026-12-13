import { DEMO_TRAINING } from "@/features/demo/participant";
import { isDemoMode } from "@/lib/demo-mode";
import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { TrainingOverview } from "./types";

/** SÖZLEŞME BEKLİYOR. Bilerek veri uydurmaz. */
export async function loadTraining(_eventSlug: string): Promise<Result<TrainingOverview>> {
  return isDemoMode() ? { status: "ready", data: DEMO_TRAINING } : unavailable();
}
