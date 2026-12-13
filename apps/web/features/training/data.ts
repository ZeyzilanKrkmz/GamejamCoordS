import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { TrainingOverview } from "./types";

/** SÖZLEŞME BEKLİYOR. Bilerek veri uydurmaz. */
export async function loadTraining(_eventSlug: string): Promise<Result<TrainingOverview>> { return unavailable(); }
