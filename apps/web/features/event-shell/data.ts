import { EventContext } from "@baun/contracts";
import { z } from "zod";
import { loadQuickState } from "@/features/attendance/data";
import { demoWorkspace } from "@/features/demo/workspace";
import { loadLobby } from "@/features/lobby/data";
import { apiGet } from "@/lib/api";
import { hasApi, isDemoMode } from "@/lib/demo-mode";
import { toApiRole, toRoleKey, toStage } from "./api-mapping";
import type { EventWorkspaceContext, RoleKey } from "./types";

export type WorkspaceResult =
  | { status: "ok"; context: EventWorkspaceContext }
  /** İstenen rol bu etkinlikte geçersiz: sunucunun belirlediği ilk geçerli role yönlendirilir (01 §2). */
  | { status: "role-fallback"; role: RoleKey }
  | { status: "no-access" }
  | { status: "signed-out" }
  | { status: "unavailable" };

const Response = EventContext.extend({ roleFallback: z.boolean() });

/** `rol` yalnız ipucudur, yetki değildir: rol ve sekmeler sunucudan gelir. */
export async function loadWorkspace(eventSlug: string, roleHint: string | undefined): Promise<WorkspaceResult> {
  if (!hasApi()) return isDemoMode() ? demoWorkspace(eventSlug, roleHint) : { status: "unavailable" };

  const query = roleHint ? `?rol=${encodeURIComponent(toApiRole(roleHint))}` : "";
  const res = await apiGet(`/events/${encodeURIComponent(eventSlug)}/context${query}`);
  if (res.kind === "unauthorized") return { status: "signed-out" };
  if (res.kind === "forbidden") return { status: "no-access" };
  if (res.kind !== "ok") return { status: "unavailable" };
  const parsed = Response.safeParse(res.data);
  if (!parsed.success) return { status: "unavailable" };
  const data = parsed.data;
  if (data.roleFallback) return { status: "role-fallback", role: toRoleKey(data.role) };

  const lobby = await loadLobby();
  const events = lobby.status === "ready" ? lobby.events : [];
  const year = events.find((e) => e.slug === data.event.slug)?.year ?? new Date().getFullYear();
  const role = toRoleKey(data.role), stage = toStage(data.event.phase);
  const attendance = await loadQuickState(data.event.slug, role, stage);
  return {
    status: "ok",
    context: {
      event: { id: data.event.id, slug: data.event.slug, name: data.event.title, year, stage },
      activeRole: role,
      attendance,
      roles: data.roles.map(toRoleKey),
      allowedAreas: data.allowedNavigation,
      switcherEvents: events.map(({ slug, name, year: y, stage, roles }) => ({ slug, name, year: y, stage, roles })),
    },
  };
}
