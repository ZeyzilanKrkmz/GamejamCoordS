import type { Request } from "express";

export interface SessionUser { id: string; isSystemAdmin: boolean; }
export const SESSION_RESOLVER = Symbol("SESSION_RESOLVER");
/** F1'de Better Auth ile uygulanır. Varsayılan: oturum yok (güvenli varsayılan). */
export interface SessionResolver { resolve(req: Request): Promise<SessionUser | null>; }
export class NoSessionResolver implements SessionResolver {
  async resolve() { return null; }
}
export type AuthedRequest = Request & { user?: SessionUser; eventAccess?: EventAccess };
export interface EventAccess {
  eventId: string; slug: string; title: string; phase: import("@baun/contracts").EventPhase;
  roles: import("@baun/contracts").EventRole[];
}
