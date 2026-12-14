import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import type { INestApplication } from "@nestjs/common";
import { startTestDb } from "./harness";
import { qrPayload, slotOf } from "../src/modules/attendance/codes";

let app: INestApplication, base: string, stopDb: () => Promise<void>, dbh: typeof import("../src/common/db.module");
const PW = "correct-horse-battery";
const U: Record<string, string> = {}; // ad → user id
const C: Record<string, string> = {}; // ad → cookie
let trainingA = "", trainingB = "", sessionA = "";
const cookieOf = (r: Response) => (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
const send = (method: string, path: string, body?: unknown, who = "") =>
  fetch(base + path, { method, headers: { "content-type": "application/json", origin: "http://localhost:3000", cookie: C[who] ?? "" }, body: body === undefined ? undefined : JSON.stringify(body) });
const code = async (r: Response) => ((await r.json()) as { code: string }).code;
const T0 = new Date(Date.now() + 86_400_000).toISOString(), T1 = new Date(Date.now() + 90_000_000).toISOString();

before(async () => {
  const db = await startTestDb(54336);
  stopDb = db.stop;
  Object.assign(process.env, { NODE_ENV: "test", DATABASE_URL: db.url, DATABASE_POOL_MAX: "1", AUTH_SIGNIN_MAX: "1000", BETTER_AUTH_URL: "http://localhost:3000" });
  const { createApp } = await import("../src/app");
  dbh = await import("../src/common/db.module");
  const { AUTH } = await import("../src/common/auth.module");
  const { createUserWithPassword } = await import("@baun/auth");
  const { events, eventRoleAssignments } = await import("@baun/db");
  app = await createApp();
  await app.listen(0);
  base = `http://127.0.0.1:${app.getHttpServer().address().port}/api/v1`;
  const d = app.get(dbh.DB), auth = app.get(AUTH);
  const [ev] = await d.insert(events).values({ slug: "kamp", title: "Kamp Jam", year: 2026, phase: "camp" }).returning();
  const roles: Record<string, string> = { org: "organizer", tr1: "trainer", tr2: "assistant_trainer", p1: "participant", p2: "participant", p3: "participant", app1: "applicant" };
  for (const [n, role] of Object.entries(roles)) {
    const u = await createUserWithPassword(auth, { email: `${n}@baun.edu.tr`, name: n, password: PW });
    U[n] = u.id;
    await d.insert(eventRoleAssignments).values({ eventId: ev!.id, userId: u.id, role: role as never });
  }
  for (const n of Object.keys(roles)) C[n] = cookieOf(await send("POST", "/auth/sign-in/email", { email: `${n}@baun.edu.tr`, password: PW }));
});
after(async () => { await app?.close(); await stopDb?.(); });

test("eğitim takvimi: yalnız organizatör oluşturur; atanan kişi eğitmen olmalı; zaman doğrulanır", async () => {
  const body = { title: "Unity'ye Giriş", startsAt: T0, endsAt: T1, staffIds: [U.tr1] };
  assert.equal((await send("POST", "/events/kamp/trainings", body, "p1")).status, 403);
  assert.equal((await send("POST", "/events/kamp/trainings", { ...body, staffIds: [U.p1] }, "org")).status, 400); // katılımcı eğitmen olamaz
  assert.equal((await send("POST", "/events/kamp/trainings", { ...body, endsAt: T0, startsAt: T1 }, "org")).status, 400);
  const a = await send("POST", "/events/kamp/trainings", body, "org");
  assert.equal(a.status, 201);
  trainingA = ((await a.json()) as { id: string }).id;
  trainingB = ((await (await send("POST", "/events/kamp/trainings", { title: "Level Design", startsAt: T1, endsAt: new Date(Date.now() + 93_600_000).toISOString(), staffIds: [U.tr2] }, "org")).json()) as { id: string }).id;
  const l = await (await send("GET", "/events/kamp/trainings", undefined, "p1")).json() as { trainings: { title: string; staff: { name: string }[] }[] };
  assert.deepEqual(l.trainings.map((t) => [t.title, t.staff.map((s) => s.name)]), [["Unity'ye Giriş", ["tr1"]], ["Level Design", ["tr2"]]]);
  assert.equal((await send("GET", "/events/kamp/trainings", undefined, "app1")).status, 403);
});

test("oturum açma: yalnız atanan eğitmen/organizatör; tek açık oturum; katılımcı açamaz", async () => {
  assert.equal((await send("POST", `/events/kamp/trainings/${trainingA}/attendance/open`, {}, "p1")).status, 403);
  assert.equal((await send("POST", `/events/kamp/trainings/${trainingA}/attendance/open`, {}, "tr2")).status, 403); // başka eğitimin yardımcısı
  const ok = await send("POST", `/events/kamp/trainings/${trainingA}/attendance/open`, { durationMinutes: 30 }, "tr1");
  assert.equal(ok.status, 201);
  sessionA = ((await ok.json()) as { sessionId: string }).sessionId;
  const dup = await send("POST", `/events/kamp/trainings/${trainingA}/attendance/open`, {}, "org");
  assert.equal(dup.status, 409);
  assert.equal(await code(dup), "already_open");
  assert.equal((await send("POST", `/events/kamp/trainings/yok/attendance/open`, {}, "org")).status, 404);
});

test("dönen kod yalnız yetkili personele; QR/kod ile yoklama; mükerrer 409", async () => {
  assert.equal((await send("GET", `/events/kamp/attendance/${sessionA}/code`, undefined, "p1")).status, 403);
  assert.equal((await send("GET", `/events/kamp/attendance/${sessionA}/code`, undefined, "tr2")).status, 403);
  const c = await (await send("GET", `/events/kamp/attendance/${sessionA}/code`, undefined, "tr1")).json() as { qr: string; code: string; expiresInSeconds: number };
  assert.match(c.qr, /^baun-att\./);
  assert.match(c.code, /^\d{6}$/);
  assert.ok(c.expiresInSeconds >= 1 && c.expiresInSeconds <= 45);

  assert.equal((await send("POST", "/events/kamp/attendance/checkin", { code: c.qr }, "p1")).status, 201);
  const dup = await send("POST", "/events/kamp/attendance/checkin", { code: c.qr }, "p1");
  assert.equal(dup.status, 409);
  assert.equal(await code(dup), "already_checked_in");
  assert.equal((await send("POST", "/events/kamp/attendance/checkin", { code: c.code }, "p2")).status, 201); // 6 haneli alternatif
  assert.equal((await send("POST", "/events/kamp/attendance/checkin", { code: c.qr }, "app1")).status, 403); // başvuru sahibi katılamaz
  assert.equal((await send("POST", "/events/kamp/attendance/checkin", { code: c.qr })).status, 401);
});

test("geçersiz, sahte ve süresi dolmuş kodlar ayrışır", async () => {
  const bad = await send("POST", "/events/kamp/attendance/checkin", { code: "000000" }, "p3");
  assert.deepEqual([bad.status, await code(bad)], [400, "invalid_code"]);
  const forged = await send("POST", "/events/kamp/attendance/checkin", { code: `baun-att.${sessionA}.${slotOf(Date.now() / 1000, 45)}.${"A".repeat(16)}` }, "p3");
  assert.deepEqual([forged.status, await code(forged)], [400, "invalid_code"]);
  const other = await send("POST", "/events/kamp/attendance/checkin", { code: `baun-att.${"1".repeat(8)}-1111-1111-1111-${"1".repeat(12)}.5.${"A".repeat(16)}` }, "p3");
  assert.equal(await code(other), "invalid_code"); // var olmayan oturum, aynı yanıt
  // gerçek sırla imzalanmış ama 5 slot önceki QR → "süresi doldu"
  const { attendanceSessions } = await import("@baun/db"); const { eq } = await import("drizzle-orm");
  const [s] = await app.get(dbh.DB).select().from(attendanceSessions).where(eq(attendanceSessions.id, sessionA));
  const old = qrPayload(sessionA, s!.secret, slotOf(Date.now() / 1000, 45) - 5);
  const exp = await send("POST", "/events/kamp/attendance/checkin", { code: old }, "p3");
  assert.deepEqual([exp.status, await code(exp)], [409, "code_expired"]);
});

test("elle yoklama: yalnız katılımcıya, değişiklik yoksa 409; kayıt listesi personele", async () => {
  assert.equal((await send("POST", `/events/kamp/attendance/${sessionA}/manual`, { userId: U.app1, status: "present", reason: "QR okutamadı" }, "tr1")).status, 400);
  assert.equal((await send("POST", `/events/kamp/attendance/${sessionA}/manual`, { userId: U.p3, status: "present", reason: "QR okutamadı" }, "p1")).status, 403);
  assert.equal((await send("POST", `/events/kamp/attendance/${sessionA}/manual`, { userId: U.p3, status: "present", reason: "QR okutamadı" }, "tr1")).status, 201);
  assert.equal((await send("POST", `/events/kamp/attendance/${sessionA}/manual`, { userId: U.p3, status: "present", reason: "QR okutamadı" }, "tr1")).status, 409);
  const r = await (await send("GET", `/events/kamp/attendance/${sessionA}/records`, undefined, "org")).json() as { records: { name: string; method: string }[] };
  assert.deepEqual(r.records.map((x) => [x.name, x.method]), [["p1", "qr"], ["p2", "code"], ["p3", "manual"]]);
});

test("kapatılan oturum 409; devam özeti sayı + yüzde", async () => {
  assert.equal((await send("POST", `/events/kamp/attendance/${sessionA}/close`, {}, "p1")).status, 403);
  assert.equal((await send("POST", `/events/kamp/attendance/${sessionA}/close`, {}, "tr1")).status, 200);
  const c = await send("GET", `/events/kamp/attendance/${sessionA}/code`, undefined, "tr1");
  assert.deepEqual([c.status, await code(c)], [409, "session_closed"]);
  // ikinci eğitim: p1 katılmaz
  const b = await send("POST", `/events/kamp/trainings/${trainingB}/attendance/open`, {}, "tr2");
  assert.equal(b.status, 201);
  const m = await (await send("GET", "/events/kamp/attendance/me", undefined, "p1")).json() as { total: number; attended: number; percent: number };
  assert.deepEqual([m.total, m.attended, m.percent], [2, 1, 50]);
  assert.equal((await send("GET", "/events/kamp/attendance/me", undefined, "tr1")).status, 403);
});

test("kod denemeleri hız sınırlıdır; kamp dışı aşamada yoklama yok", async () => {
  let last = 0;
  for (let i = 0; i < 25; i++) { last = (await send("POST", "/events/kamp/attendance/checkin", { code: String(100000 + i) }, "p3")).status; if (last === 429) break; }
  assert.equal(last, 429);
  const { events } = await import("@baun/db"); const { eq } = await import("drizzle-orm");
  await app.get(dbh.DB).update(events).set({ phase: "jam" }).where(eq(events.slug, "kamp"));
  assert.equal(await code(await send("POST", `/events/kamp/trainings/${trainingA}/attendance/open`, {}, "tr1")), "wrong_phase");
});
