import { DEMO_TEAM } from "@/features/demo/participant";
import { isDemoMode } from "@/lib/demo-mode";
import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { TeamOverview } from "./types";

/** SÖZLEŞME BEKLİYOR. Bilerek veri uydurmaz. */
export async function loadTeam(_eventSlug: string): Promise<Result<TeamOverview>> {
  return isDemoMode() ? { status: "ready", data: DEMO_TEAM } : unavailable();
}
