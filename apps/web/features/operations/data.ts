import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { OpsOverview } from "./types";

/** SÖZLEŞME BEKLİYOR. Bilerek veri uydurmaz. */
export async function loadOperations(_eventSlug: string): Promise<Result<OpsOverview>> { return unavailable(); }
