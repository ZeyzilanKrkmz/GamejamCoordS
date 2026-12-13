import { AREA_CATALOG } from "@/features/event-shell/nav-catalog";
import type { WorkspaceResult } from "@/features/event-shell/data";
import type { LobbyEvent, RoleKey } from "@/features/event-shell/types";

/** YALNIZ demo modu, API yokken: örnek etkinlikler. Hiçbiri gerçek kayıt değildir. */
export const DEMO_EVENTS: LobbyEvent[] = [
  { id: "demo-1", slug: "baun-jam-2026", name: "BAÜN Game Jam", year: 2026, stage: "jam", roles: ["participant", "organizer", "jury", "instructor"], pendingCount: 0 },
  { id: "demo-2", slug: "baun-kamp-2027", name: "BAÜN Eğitim Kampı", year: 2027, stage: "applications", roles: ["applicant"], pendingCount: 0 },
];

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
    },
  };
}
