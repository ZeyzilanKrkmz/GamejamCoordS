import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import type { INestApplication } from "@nestjs/common";
import { startTestDb } from "./harness";

let app: INestApplication, base: string, stopDb: () => Promise<void>;
const PW = "correct-horse-battery";
const cookieOf = (r: Response) => (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
const send = (method: string, path: string, body?: unknown, cookie = "") =>
  fetch(base + path, { method, headers: { "content-type": "application/json", origin: "http://localhost:3000", cookie }, body: body === undefined ? undefined : JSON.stringify(body) });
const login = async (email: string) => cookieOf(await send("POST", "/auth/sign-in/email", { email, password: PW }));

const FORM = {
  fields: [{ key: "motivasyon", label: "Neden katılmak istiyorsun?", type: "textarea", required: true, maxLength: 500 }],
  faculties: [{ name: "Mühendislik", departments: ["Bilgisayar", "Elektrik"] }],
  allowedEmailDomains: ["baun.edu.tr"],
};
const APP = { studentNo: "2021001", faculty: "Mühendislik", department: "Bilgisayar", answers: { motivasyon: "Oyun yapmak" }, submit: true };

before(async () => {
  const db = await startTestDb(54330);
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
  const d = app.get(DB);
  const org = await createUserWithPassword(app.get(AUTH), { email: "org@baun.edu.tr", name: "Org", password: PW });
  const [open] = await d.insert(events).values({ slug: "app-jam", title: "Başvuru Jam", year: 2026, phase: "application" }).returning();
  await d.insert(events).values({ slug: "kapali-jam", title: "Kapalı", year: 2026, phase: "camp" });
  await d.insert(eventRoleAssignments).values({ eventId: open!.id, userId: org.id, role: "organizer" });
});
after(async () => { await app?.close(); await stopDb?.(); });

const verifyLatestEmail = async (to: string) => {
  const { DB } = await import("../src/common/db.module");
  const { emailDeliveries } = await import("@baun/db");
  const { eq, and, desc } = await import("drizzle-orm");
  const [row] = await app.get(DB).select().from(emailDeliveries).where(and(eq(emailDeliveries.to, to), eq(emailDeliveries.template, "verify-email"))).orderBy(desc(emailDeliveries.createdAt)).limit(1);
  assert.ok(row, "doğrulama e-postası outbox'a yazılmış olmalı");
  const url = new URL((row.payload as { url: string }).url);
  const r = await fetch(base + url.pathname.replace("/api/v1", "") + url.search, { redirect: "manual" });
  assert.ok(r.status < 400, `doğrulama bağlantısı çalışmalı (${r.status})`);
};

test("organizatör form sürümü açar; katılımcı/anonim açamaz; geçersiz form 400", async () => {
  const org = await login("org@baun.edu.tr");
  assert.equal((await send("POST", "/events/app-jam/forms", FORM)).status, 401);
  assert.equal((await send("POST", "/events/app-jam/forms", { ...FORM, allowedEmailDomains: [] }, org)).status, 400);
  assert.equal((await send("POST", "/events/app-jam/forms", { ...FORM, fields: [{ key: "x", label: "x", type: "select" }] }, org)).status, 400);
  const ok = await send("POST", "/events/app-jam/forms", FORM, org);
  assert.equal(ok.status, 201);
  assert.deepEqual(await ok.json(), { version: 1 });
});

test("herkese açık form yalnız başvuru dönemindeki etkinlikte", async () => {
  const r = await send("GET", "/public/events/app-jam/form");
  assert.equal(r.status, 200);
  const f = await r.json() as { version: number; allowedEmailDomains: string[] };
  assert.deepEqual([f.version, f.allowedEmailDomains], [1, ["baun.edu.tr"]]);
  assert.equal((await send("GET", "/public/events/kapali-jam/form")).status, 404);
  assert.equal((await send("GET", "/public/events/yok/form")).status, 404);
});

test("kayıt: yanlış alan adı 400; doğru 202; tekrar kayıt aynı yanıt ve tek hesap", async () => {
  const body = { email: "ayse@baun.edu.tr", name: "Ayşe", password: PW };
  assert.equal((await send("POST", "/public/events/app-jam/register", { ...body, email: "ayse@gmail.com" })).status, 400);
  assert.equal((await send("POST", "/public/events/app-jam/register", { ...body, password: "kisa" })).status, 400);
  assert.equal((await send("POST", "/public/events/kapali-jam/register", body)).status, 404);
  const first = await send("POST", "/public/events/app-jam/register", body);
  const again = await send("POST", "/public/events/app-jam/register", { ...body, name: "Başkası", password: "baska-parola-1234" });
  assert.equal(first.status, 202);
  assert.equal(again.status, 202);
  assert.deepEqual(await again.json(), await first.json());
  assert.equal((await send("POST", "/auth/sign-in/email", { email: "ayse@baun.edu.tr", password: "baska-parola-1234" })).status, 401);
});

test("başvuru: taslak serbest, gönderim e-posta doğrulaması ister, doğrulama sonrası geçer", async () => {
  const c = await login("ayse@baun.edu.tr");
  assert.equal((await send("PUT", "/events/app-jam/application", { ...APP, submit: false, answers: {} }, c)).status, 200);
  const blocked = await send("PUT", "/events/app-jam/application", APP, c);
  assert.equal(blocked.status, 409);
  await verifyLatestEmail("ayse@baun.edu.tr");
  const sent = await send("PUT", "/events/app-jam/application", APP, c);
  assert.equal(sent.status, 200);
  assert.equal(((await sent.json()) as { status: string }).status, "submitted");
  const mine = await (await send("GET", "/events/app-jam/application", undefined, c)).json() as { status: string; submittedAt: string };
  assert.equal(mine.status, "submitted");
  assert.ok(mine.submittedAt);
});

test("doğrulama hataları ayrıntılıdır; zorunlu alan ve bölüm kontrolü", async () => {
  const c = await login("ayse@baun.edu.tr");
  const bad = await send("PUT", "/events/app-jam/application", { ...APP, department: "Hukuk", answers: {} }, c);
  assert.equal(bad.status, 400);
  const j = await bad.json() as { code: string; details: { path: string }[] };
  assert.equal(j.code, "validation_failed");
  assert.deepEqual(j.details.map((d) => d.path).sort(), ["answers.motivasyon", "department"]);
});

test("mükerrer öğrenci numarası 409 (DB UNIQUE)", async () => {
  await send("POST", "/public/events/app-jam/register", { email: "mehmet@ogr.baun.edu.tr", name: "Mehmet", password: PW });
  const c = await login("mehmet@ogr.baun.edu.tr");
  const r = await send("PUT", "/events/app-jam/application", { ...APP, submit: false }, c);
  assert.equal(r.status, 409);
  assert.equal((await send("PUT", "/events/app-jam/application", { ...APP, submit: false, studentNo: "2021002" }, c)).status, 200);
});

test("organizatör listeler; başvuru sahibi listeleyemez; başkasının başvurusu görünmez", async () => {
  const org = await login("org@baun.edu.tr"), ayse = await login("ayse@baun.edu.tr");
  assert.equal((await send("GET", "/events/app-jam/applications", undefined, ayse)).status, 403);
  const l = await (await send("GET", "/events/app-jam/applications?limit=1", undefined, org)).json() as { applications: { email: string }[]; next: string | null };
  assert.equal(l.applications.length, 1);
  assert.ok(l.next);
  const sub = await (await send("GET", "/events/app-jam/applications?status=submitted", undefined, org)).json() as { applications: { email: string }[] };
  assert.deepEqual(sub.applications.map((a) => a.email), ["ayse@baun.edu.tr"]);
});

test("başvuru dönemi kapanınca yazılamaz", async () => {
  const { DB } = await import("../src/common/db.module");
  const { events } = await import("@baun/db");
  const { eq } = await import("drizzle-orm");
  await app.get(DB).update(events).set({ phase: "selection" }).where(eq(events.slug, "app-jam"));
  const c = await login("ayse@baun.edu.tr");
  assert.equal((await send("PUT", "/events/app-jam/application", APP, c)).status, 409);
});

test("kayıt ucu hız sınırı: IP başına saatte 10 deneme, sonra 429 + Retry-After", async () => {
  // Önceki testlerde zaten birkaç deneme yapıldı; sınırı aşana kadar dene.
  let last: Response | undefined;
  for (let i = 0; i < 12; i++) {
    last = await send("POST", "/public/events/kapali-jam/register", { email: `x${i}@baun.edu.tr`, name: "Xx", password: PW });
    if (last.status === 429) break;
  }
  assert.equal(last!.status, 429);
  assert.ok(Number(last!.headers.get("retry-after")) > 0);
  assert.equal(((await last!.json()) as { code: string }).code, "rate_limited");
});
