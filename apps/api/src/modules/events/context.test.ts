import test from "node:test";
import assert from "node:assert/strict";
import { buildContext, lobbyGroup, resolveRole } from "./context";

const base = { eventId: "e1", slug: "baun-2026", title: "BAÜN", phase: "jam" as const };

test("atanmamış rol istenirse ilk geçerli role düşer", () => {
  const r = resolveRole(["participant"], "organizer");
  assert.deepEqual(r, { role: "participant", fellBack: true });
});
test("atanmış rol tercihi korunur", () => {
  assert.equal(resolveRole(["participant", "jury"], "jury").role, "jury");
});
test("rol sorgusu yetki vermez: navigasyon yalnız çözülen rolden gelir", () => {
  const ctx = buildContext({ ...base, roles: ["participant"] }, "organizer");
  assert.ok(!ctx.allowedNavigation.includes("ayarlar"));
  assert.ok(ctx.allowedNavigation.includes("gorev-gunlugu"));
  assert.equal(ctx.roleFallback, true);
});
test("arşiv salt okunur", () => {
  assert.equal(buildContext({ ...base, phase: "archive", roles: ["jury"] }).event.readonly, true);
});
test("lobi grupları sunucu saatine göre", () => {
  const now = new Date("2026-06-01");
  assert.equal(lobbyGroup("application", new Date("2026-09-01"), now), "upcoming");
  assert.equal(lobbyGroup("camp", null, now), "active");
  assert.equal(lobbyGroup("archive", null, now), "archive");
});
