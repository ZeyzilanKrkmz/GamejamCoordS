import { type EventContext, type EventPhase, type EventRole, ROLE_NAVIGATION } from "@baun/contracts";

const ROLE_ORDER: EventRole[] = ["organizer", "participant", "trainer", "assistant_trainer", "jury", "applicant"];

export interface ResolvedRole { role: EventRole; fellBack: boolean; }

/** `rol` sorgusu yalnız tercihtir: atanmamışsa kullanıcının ilk geçerli rolüne düşülür. */
export function resolveRole(assigned: EventRole[], requested?: string): ResolvedRole {
  const sorted = [...assigned].sort((a, b) => ROLE_ORDER.indexOf(a) - ROLE_ORDER.indexOf(b));
  const first = sorted[0];
  if (!first) throw new Error("rolsüz kullanıcı için çağrılmamalı");
  if (requested && assigned.includes(requested as EventRole)) return { role: requested as EventRole, fellBack: false };
  return { role: first, fellBack: requested !== undefined };
}

export function buildContext(
  access: { eventId: string; slug: string; title: string; phase: EventPhase; roles: EventRole[] },
  requestedRole?: string,
): EventContext & { roleFallback: boolean } {
  const { role, fellBack } = resolveRole(access.roles, requestedRole);
  return {
    event: { id: access.eventId, slug: access.slug, title: access.title, phase: access.phase, readonly: access.phase === "archive" },
    role,
    roles: access.roles,
    allowedNavigation: [...ROLE_NAVIGATION[role]],
    roleFallback: fellBack,
  };
}

/** Lobi gruplaması sunucu saatine/aşamaya göre; istemci saatine güvenilmez. */
export function lobbyGroup(phase: EventPhase, startsAt: Date | null, now: Date): "active" | "upcoming" | "archive" {
  if (phase === "archive") return "archive";
  if (phase === "application" && startsAt && startsAt > now) return "upcoming";
  return "active";
}
