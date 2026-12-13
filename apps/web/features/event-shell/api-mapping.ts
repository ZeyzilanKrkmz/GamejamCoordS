import type { EventPhase, EventRole } from "@baun/contracts";
import type { LifecycleStage, RoleKey } from "./types";

/** API sözleşmesindeki adlar ile görünüm tiplerindeki adlar arasındaki tek çeviri noktası. */
export function toRoleKey(role: EventRole): RoleKey {
  if (role === "trainer") return "instructor";
  if (role === "assistant_trainer") return "assistant_instructor";
  return role;
}

export function toApiRole(role: string): string {
  if (role === "instructor") return "trainer";
  if (role === "assistant_instructor") return "assistant_trainer";
  return role;
}

const STAGE: Record<EventPhase, LifecycleStage> = {
  application: "applications", selection: "selection", camp: "camp", jam: "jam",
  judging: "judging", results: "results", archive: "archived",
};
export const toStage = (phase: EventPhase): LifecycleStage => STAGE[phase];
