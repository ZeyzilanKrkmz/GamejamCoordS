import { LobbyResponse } from "@baun/contracts";
import { DEMO_EVENTS } from "@/features/demo/workspace";
import { toRoleKey, toStage } from "@/features/event-shell/api-mapping";
import type { LobbyEvent } from "@/features/event-shell/types";
import { apiGet } from "@/lib/api";
import { hasApi, isDemoMode } from "@/lib/demo-mode";

export type LobbyResult =
  | { status: "ready"; events: LobbyEvent[] }
  | { status: "signed-out" }
  | { status: "unavailable" };

/** API tanımlıysa gerçek veri; değilse yalnız demo modunda örnek etkinlikler. */
export async function loadLobby(): Promise<LobbyResult> {
  if (!hasApi()) return isDemoMode() ? { status: "ready", events: DEMO_EVENTS } : { status: "unavailable" };
  const res = await apiGet("/lobby");
  if (res.kind === "unauthorized") return { status: "signed-out" };
  if (res.kind !== "ok") return { status: "unavailable" };
  const parsed = LobbyResponse.safeParse(res.data);
  if (!parsed.success) return { status: "unavailable" };
  return {
    status: "ready",
    events: parsed.data.events.map((e) => ({
      id: e.id, slug: e.slug, name: e.title, year: e.year, stage: toStage(e.phase),
      roles: e.roles.map(toRoleKey), pendingCount: 0,
    })),
  };
}
