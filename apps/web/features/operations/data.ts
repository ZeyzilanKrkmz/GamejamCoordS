import { demoOperations } from "@/features/demo/staff";
import { isDemoMode } from "@/lib/demo-mode";
import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { OpsOverview } from "./types";

/** SÖZLEŞME BEKLİYOR. Bilerek veri uydurmaz. */
export async function loadOperations(eventSlug: string): Promise<Result<OpsOverview>> {
  return isDemoMode() ? { status: "ready", data: demoOperations(eventSlug) } : unavailable();
}
