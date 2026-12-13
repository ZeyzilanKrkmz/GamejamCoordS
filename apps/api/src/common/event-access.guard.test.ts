import "reflect-metadata";
import test from "node:test";
import assert from "node:assert/strict";
import { Reflector } from "@nestjs/core";
import { EventAccessGuard, Roles } from "./event-access.guard";

class C { @Roles("organizer") handler() {} }
const ctx = (req: object) => ({ switchToHttp: () => ({ getRequest: () => req }), getHandler: () => C.prototype.handler }) as never;
const access = { eventId: "e", slug: "s", title: "t", phase: "jam" as const, roles: ["participant" as const] };
const mk = (user: unknown, found: unknown) => new EventAccessGuard(new Reflector(), { resolve: async () => user as never }, { findAccess: async () => found as never });

test("oturumsuz → 401", async () => {
  await assert.rejects(mk(null, access).canActivate(ctx({ params: { slug: "s" } })), { status: 401 });
});
test("erişimsiz etkinlik → 404 (varlık sızmaz)", async () => {
  await assert.rejects(mk({ id: "u", isSystemAdmin: false }, null).canActivate(ctx({ params: { slug: "s" } })), { status: 404 });
});
test("yanlış rol → 403; sorgudaki rol yetki vermez", async () => {
  await assert.rejects(mk({ id: "u", isSystemAdmin: true }, access).canActivate(ctx({ params: { slug: "s" }, query: { rol: "organizer" } })), { status: 403 });
});
