import { AREA_CATALOG } from "@/features/event-shell/nav-catalog";
import type { WorkspaceResult } from "@/features/event-shell/data";
import type { RoleKey } from "@/features/event-shell/types";
import { DEMO_EVENTS } from "./events";

export { DEMO_EVENTS };

export function demoWorkspace(slug: string, roleHint: string | undefined): WorkspaceResult {
  const event = DEMO_EVENTS.find((e) => e.slug === slug);
  if (!event) return { status: "no-access" };
  const role = (roleHint ?? event.roles[0]) as RoleKey;
  if (!event.roles.includes(role)) return { status: "role-fallback", role: event.roles[0]! };
  return {
    status: "ok",
    context: {
      event: { id: event.id, slug, name: event.name, year: event.year, stage: event.stage },
      activeRole: role,
      roles: event.roles,
      allowedAreas: AREA_CATALOG[role].map((a) => a.segment),
      switcherEvents: DEMO_EVENTS.map(({ slug: s, name, year, stage, roles }) => ({ slug: s, name, year, stage, roles })),
      attendance: event.stage === "camp" && role === "participant" ? { state: "active", sessionName: "Unity Temelleri, Oturum 4" } : undefined,
    },
  };
}
