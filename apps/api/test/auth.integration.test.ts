import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import type { INestApplication } from "@nestjs/common";
import { startTestDb } from "./harness";

let app: INestApplication, base: string, stopDb: () => Promise<void>;
let seed: { adminId: string; userId: string; slug: string };

const cookieOf = (r: Response) => (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
const post = (path: string, body: unknown, cookie = "") =>
  fetch(base + path, { method: "POST", headers: { "content-type": "application/json", origin: "http://localhost:3000", cookie }, body: JSON.stringify(body) });
const get = (path: string, cookie = "") => fetch(base + path, { headers: { cookie } });

before(async () => {
  const db = await startTestDb(54329);
  stopDb = db.stop;
  Object.assign(process.env, { NODE_ENV: "test", DATABASE_URL: db.url, DATABASE_POOL_MAX: "1", AUTH_SIGNIN_MAX: "1000", BETTER_AUTH_URL: "http://localhost:3000" });
  const { createApp } = await import("../src/app");
  const { AUTH } = await import("../src/common/auth.module");
  const { DB } = await import("../src/common/db.module");
  const { createUserWithPassword } = await import("@baun/auth");
  const { events, eventRoleAssignments } = await import("@baun/db");
  app = await createApp();
  await app.listen(0);
  base = `http://127.0.0.1:${app.getHttpServer().address().port}/api/v1`;
  const auth = app.get(AUTH), d = app.get(DB);
  const admin = await createUserWithPassword(auth, { email: "Admin@baun.edu.tr", name: "Admin", password: "correct-horse-battery", isSystemAdmin: true });
  const user = await createUserWithPassword(auth, { email: "ogr@baun.edu.tr", name: "Öğrenci", password: "correct-horse-battery" });
  const [ev] = await d.insert(events).values({ slug: "baun-2026", title: "BAÜN Jam", year: 2026, phase: "jam" }).returning();
  await d.insert(eventRoleAssignments).values({ eventId: ev!.id, userId: user.id, role: "participant" });
  seed = { adminId: admin.id, userId: user.id, slug: "baun-2026" };
});
after(async () => { await app?.close(); await stopDb?.(); });

test("oturumsuz istek 401", async () => {
  assert.equal((await get("/lobby")).status, 401);
});
test("genel kayıt kapalı", async () => {
  const r = await post("/auth/sign-up/email", { email: "x@baun.edu.tr", password: "correct-horse-battery", name: "X" });
  assert.ok(r.status >= 400);
});
test("yanlış parola reddedilir; doğru parola HttpOnly cookie verir", async () => {
  assert.equal((await post("/auth/sign-in/email", { email: "ogr@baun.edu.tr", password: "yanlis-parola-123" })).status, 401);
  const ok = await post("/auth/sign-in/email", { email: "ogr@baun.edu.tr", password: "correct-horse-battery" });
  assert.equal(ok.status, 200);
  const raw = ok.headers.getSetCookie().join("\n");
  assert.match(raw, /HttpOnly/i);
  assert.match(raw, /SameSite=Lax/i);
});
test("katılımcı: lobi + bağlam; rol sorgusu yetki vermez", async () => {
  const c = cookieOf(await post("/auth/sign-in/email", { email: "ogr@baun.edu.tr", password: "correct-horse-battery" }));
  const lobby = await (await get("/lobby", c)).json() as { events: { slug: string; group: string }[] };
  assert.deepEqual(lobby.events.map((e) => [e.slug, e.group]), [["baun-2026", "active"]]);
  const ctx = await (await get(`/events/${seed.slug}/context?rol=organizer`, c)).json() as { role: string; roleFallback: boolean; allowedNavigation: string[] };
  assert.equal(ctx.role, "participant");
  assert.equal(ctx.roleFallback, true);
  assert.ok(!ctx.allowedNavigation.includes("ayarlar"));
  assert.equal((await post(`/events/${seed.slug}/roles`, { userId: seed.userId, role: "organizer" }, c)).status, 403);
  assert.equal((await post("/events", { slug: "yeni-jam", title: "Yeni Jam", year: 2027 }, c)).status, 403);
});
test("başka etkinlik: varlık sızmaz (404)", async () => {
  const c = cookieOf(await post("/auth/sign-in/email", { email: "ogr@baun.edu.tr", password: "correct-horse-battery" }));
  assert.equal((await get("/events/yok-boyle-bir/context", c)).status, 404);
});
test("sistem yöneticisi etkinlik açar; çift slug 409; organizatör ataması denetlenir", async () => {
  const c = cookieOf(await post("/auth/sign-in/email", { email: "admin@baun.edu.tr", password: "correct-horse-battery" }));
  assert.equal((await post("/events", { slug: "yeni-jam", title: "Yeni Jam", year: 2027 }, c)).status, 201);
  assert.equal((await post("/events", { slug: "yeni-jam", title: "Yeni Jam", year: 2027 }, c)).status, 409);
  assert.equal((await post("/events", { slug: "Kotu Slug", title: "x", year: 1 }, c)).status, 400);
  // sistem yöneticisi etkinlik rolü olmadan çalışma alanına girmez (görevler ayrılığı)
  assert.equal((await get("/events/yeni-jam/context", c)).status, 404);
});
test("pasif kullanıcı giriş yapamaz; oturumu da düşer", async () => {
  const { DB } = await import("../src/common/db.module");
  const { users } = await import("@baun/db");
  const { eq } = await import("drizzle-orm");
  const c = cookieOf(await post("/auth/sign-in/email", { email: "ogr@baun.edu.tr", password: "correct-horse-battery" }));
  assert.equal((await get("/lobby", c)).status, 200);
  await app.get(DB).update(users).set({ isActive: false }).where(eq(users.id, seed.userId));
  assert.equal((await get("/lobby", c)).status, 401);
  assert.ok((await post("/auth/sign-in/email", { email: "ogr@baun.edu.tr", password: "correct-horse-battery" })).status >= 400);
});

// ---- Tema kilidi + denetim kaydı ----
const login = async (email: string) => cookieOf(await post("/auth/sign-in/email", { email, password: "correct-horse-battery" }));

test("tema: erken okunamaz, organizatör görür, sürümler değişmez, arşivde yazılamaz", async () => {
  const { DB } = await import("../src/common/db.module");
  const { users, events, eventRoleAssignments, eventThemeVersions } = await import("@baun/db");
  const { eq } = await import("drizzle-orm");
  const d = app.get(DB);
  await d.update(users).set({ isActive: true }).where(eq(users.id, seed.userId));
  const [org] = await d.select().from(users).where(eq(users.email, "admin@baun.edu.tr"));
  const [ev] = await d.select().from(events).where(eq(events.slug, "baun-2026"));
  await d.insert(eventRoleAssignments).values({ eventId: ev!.id, userId: org!.id, role: "organizer" });
  const orgC = await login("admin@baun.edu.tr"), partC = await login("ogr@baun.edu.tr");

  const future = new Date(Date.now() + 3600_000).toISOString();
  assert.equal((await post(`/events/baun-2026/themes`, { secretTheme: "Gizli", revealAt: future }, partC)).status, 403);
  assert.equal((await post(`/events/baun-2026/themes`, { secretTheme: "Gizli", revealAt: "yarin" }, orgC)).status, 400);
  assert.equal((await post(`/events/baun-2026/themes`, { theme: { accent: "#0f0" }, secretTheme: "Işık", revealAt: future }, orgC)).status, 201);
  assert.equal((await post(`/events/baun-2026/themes`, { secretTheme: "Işık v2", revealAt: future }, orgC)).status, 201);

  const asPart = await get(`/events/baun-2026/theme`, partC);
  assert.equal(asPart.headers.get("cache-control"), "private, no-store");
  const p = await asPart.json() as { version: number; revealed: boolean; secretTheme: string | null; revealAt: string | null };
  assert.deepEqual([p.version, p.revealed, p.secretTheme, p.revealAt], [2, false, null, null]);
  assert.ok(!JSON.stringify(p).includes("Işık"));
  const o = await (await get(`/events/baun-2026/theme`, orgC)).json() as { secretTheme: string };
  assert.equal(o.secretTheme, "Işık v2");

  // sürümler değişmezdir (tetikleyici)
  await assert.rejects(d.update(eventThemeVersions).set({ secretTheme: "x" }).where(eq(eventThemeVersions.version, 1)));
  // reveal_at geçmişteki yeni sürüm: DB saati geçtiği için katılımcı da görür
  assert.equal((await post(`/events/baun-2026/themes`, { secretTheme: "Açık tema", revealAt: new Date(Date.now() - 60_000).toISOString() }, orgC)).status, 201);
  const open = await (await get(`/events/baun-2026/theme`, partC)).json() as { version: number; revealed: boolean; secretTheme: string };
  assert.deepEqual([open.version, open.revealed, open.secretTheme], [3, true, "Açık tema"]);

  await d.update(events).set({ phase: "archive" }).where(eq(events.id, ev!.id));
  assert.equal((await post(`/events/baun-2026/themes`, { secretTheme: "Geç", revealAt: future }, orgC)).status, 409);
});

test("denetim kaydı: yalnız sistem yöneticisi okur; kayıt silinemez/değişmez", async () => {
  const { DB } = await import("../src/common/db.module");
  const { auditLog } = await import("@baun/db");
  const adminC = await login("admin@baun.edu.tr"), partC = await login("ogr@baun.edu.tr");
  assert.equal((await get("/system/audit", partC)).status, 403);
  assert.equal((await get("/system/audit")).status, 401);
  const r = await (await get("/system/audit?limit=2", adminC)).json() as { entries: { action: string }[]; next: string | null };
  assert.equal(r.entries.length, 2);
  assert.ok(r.next);
  const all = await (await get("/system/audit?limit=200", adminC)).json() as { entries: { action: string }[] };
  assert.ok(all.entries.some((e) => e.action === "event.create"));
  assert.ok(all.entries.some((e) => e.action === "event.theme.version"));
  await assert.rejects(app.get(DB).delete(auditLog));
});
