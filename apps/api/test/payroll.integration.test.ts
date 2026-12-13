import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import type { INestApplication } from "@nestjs/common";
import { startTestDb } from "./harness";

let app: INestApplication, base: string, stopDb: () => Promise<void>, dbh: typeof import("../src/common/db.module");
const PW = "correct-horse-battery";
const U: Record<string, string> = {}, C: Record<string, string> = {};
let tPast1 = "", tPast2 = "", tFuture = "";
const cookieOf = (r: Response) => (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
const send = (method: string, path: string, body?: unknown, who = "") =>
  fetch(base + path, { method, headers: { "content-type": "application/json", origin: "http://localhost:3000", cookie: C[who] ?? "" }, body: body === undefined ? undefined : JSON.stringify(body) });
const json = async <T = Record<string, unknown>>(r: Response) => (await r.json()) as T;
const hours = (t: string, who: string, minutes: number, by = "org") => send("POST", `/events/hak/trainings/${t}/hours`, { userId: U[who], minutes }, by);

before(async () => {
  const db = await startTestDb(54337);
  stopDb = db.stop;
  Object.assign(process.env, { NODE_ENV: "test", DATABASE_URL: db.url, DATABASE_POOL_MAX: "1", AUTH_SIGNIN_MAX: "1000", BETTER_AUTH_URL: "http://localhost:3000" });
  const { createApp } = await import("../src/app");
  dbh = await import("../src/common/db.module");
  const { AUTH } = await import("../src/common/auth.module");
  const { createUserWithPassword } = await import("@baun/auth");
  const { events, eventRoleAssignments, trainings, trainingStaff } = await import("@baun/db");
  app = await createApp();
  await app.listen(0);
  base = `http://127.0.0.1:${app.getHttpServer().address().port}/api/v1`;
  const d = app.get(dbh.DB), auth = app.get(AUTH);
  const [ev] = await d.insert(events).values({ slug: "hak", title: "Hakediş Jam", year: 2026, phase: "camp" }).returning();
  const roles: Record<string, string> = { org: "organizer", tr1: "trainer", tr2: "assistant_trainer", p1: "participant" };
  for (const [n, role] of Object.entries(roles)) {
    const u = await createUserWithPassword(auth, { email: `${n}@baun.edu.tr`, name: n, password: PW });
    U[n] = u.id;
    await d.insert(eventRoleAssignments).values({ eventId: ev!.id, userId: u.id, role: role as never });
  }
  const ago = (h: number) => new Date(Date.now() - h * 3600_000);
  const mk = async (title: string, s: Date, e: Date, staff: string[]) => {
    const [t] = await d.insert(trainings).values({ eventId: ev!.id, title, startsAt: s, endsAt: e }).returning();
    for (const n of staff) await d.insert(trainingStaff).values({ trainingId: t!.id, userId: U[n]! });
    return t!.id;
  };
  tPast1 = await mk("Unity", ago(5), ago(3), ["tr1", "tr2"]);
  tPast2 = await mk("Level Design", ago(3), ago(2), ["tr1"]);
  tFuture = await mk("Gelecek", new Date(Date.now() + 3600_000), new Date(Date.now() + 7200_000), ["tr1"]);
  for (const n of Object.keys(roles)) C[n] = cookieOf(await send("POST", "/auth/sign-in/email", { email: `${n}@baun.edu.tr`, password: PW }));
});
after(async () => { await app?.close(); await stopDb?.(); });

test("tarife yokken onay 409; tarife yalnız organizatör tarafından", async () => {
  const r = await hours(tPast1, "tr1", 90);
  assert.deepEqual([r.status, (await json<{ code: string }>(r)).code], [409, "tariff_missing"]);
  assert.equal((await send("PUT", "/events/hak/payroll/tariffs", { role: "trainer", rateMinor: 15000 }, "tr1")).status, 403);
  assert.equal((await send("PUT", "/events/hak/payroll/tariffs", { role: "participant", rateMinor: 1 }, "org")).status, 400);
  assert.equal((await send("PUT", "/events/hak/payroll/tariffs", { role: "trainer", rateMinor: -5 }, "org")).status, 400);
  assert.equal((await send("PUT", "/events/hak/payroll/tariffs", { role: "trainer", rateMinor: 15000 }, "org")).status, 200);
  assert.equal((await send("PUT", "/events/hak/payroll/tariffs", { role: "assistant_trainer", rateMinor: 10000 }, "org")).status, 200);
  const t = await json<{ tariffs: { role: string; rateMinor: number }[] }>(await send("GET", "/events/hak/payroll/tariffs", undefined, "org"));
  assert.deepEqual(t.tariffs.map((x) => [x.role, x.rateMinor]).sort(), [["assistant_trainer", 10000], ["trainer", 15000]]);
});

test("süre onayı: bitmemiş eğitim, atanmamış kişi, yetki, mükerrer", async () => {
  const early = await hours(tFuture, "tr1", 60);
  assert.deepEqual([early.status, (await json<{ code: string }>(early)).code], [409, "training_not_finished"]);
  assert.equal((await json<{ code: string }>(await hours(tPast2, "tr2", 60))).code, "not_assigned"); // tr2 bu eğitime atanmamış
  assert.equal((await json<{ code: string }>(await hours(tPast2, "p1", 60))).code, "not_assigned");
  assert.equal((await hours(tPast1, "tr1", 90, "tr1")).status, 403); // eğitmen kendi süresini onaylayamaz
  const ok = await hours(tPast1, "tr1", 90);
  assert.equal(ok.status, 201);
  const okBody = await json<{ id: string; amountMinor: number; rateMinor: number }>(ok);
  assert.deepEqual([okBody.amountMinor, okBody.rateMinor, typeof okBody.id], [22500, 15000, "string"]); // 90 dk × 150 TL
  const dup = await hours(tPast1, "tr1", 90);
  assert.deepEqual([dup.status, (await json<{ code: string }>(dup)).code], [409, "already_confirmed"]);
  assert.equal((await hours(tPast1, "tr2", 60)).status, 201); // yardımcı: 10000 → 10000
});

test("tarife anlık kopyası: sonraki tarife değişimi eski satırı etkilemez", async () => {
  assert.equal((await send("PUT", "/events/hak/payroll/tariffs", { role: "trainer", rateMinor: 20000 }, "org")).status, 200);
  const r = await json<{ amountMinor: number; rateMinor: number }>(await hours(tPast2, "tr1", 60));
  assert.deepEqual([r.rateMinor, r.amountMinor], [20000, 20000]);
  const e = await json<{ entries: { training: string; rateMinor: number; amountMinor: number }[] }>(await send("GET", `/events/hak/payroll?userId=${U.tr1}`, undefined, "org"));
  assert.deepEqual(e.entries.map((x) => [x.training, x.rateMinor, x.amountMinor]), [["Unity", 15000, 22500], ["Level Design", 20000, 20000]]);
});

test("düzeltme yeni fark satırıdır; eski oran korunur, gerekçe zorunlu, değişmeyen düzeltme reddedilir", async () => {
  const path = `/events/hak/trainings/${tPast1}/hours/${U.tr1}/correction`;
  assert.equal((await send("POST", path, { minutes: 120, reason: "x" }, "org")).status, 400);
  assert.equal((await send("POST", path, { minutes: 120, reason: "Gerçek süre 2 saat" }, "tr1")).status, 403);
  assert.equal((await send("POST", path, { minutes: 90, reason: "Aynı değer" }, "org")).status, 409);
  const c = await send("POST", path, { minutes: 120, reason: "Gerçek süre 2 saat" }, "org");
  assert.equal(c.status, 201);
  assert.deepEqual(await json(c).then(({ deltaMinutes, deltaAmountMinor }) => ({ deltaMinutes, deltaAmountMinor })), { deltaMinutes: 30, deltaAmountMinor: 7500 }); // 120 dk × 150 TL = 300 TL; eski 225 TL → +75 TL
  const down = await json<{ deltaAmountMinor: number }>(await send("POST", path, { minutes: 60, reason: "Hatalı giriş düzeltildi" }, "org"));
  assert.equal(down.deltaAmountMinor, -15000); // 60 dk × 150 TL = 150 TL; mevcut 300 TL
  const e = await json<{ entries: { kind: string; minutes: number; amountMinor: number; rateMinor: number }[]; summary: { accruedMinor: number }[] }>(await send("GET", `/events/hak/payroll?userId=${U.tr1}`, undefined, "org"));
  assert.deepEqual(e.entries.filter((x) => x.kind !== "payment").map((x) => [x.kind, x.minutes, x.amountMinor, x.rateMinor]), [["accrual", 90, 22500, 15000], ["accrual", 60, 20000, 20000], ["correction", 30, 7500, 15000], ["correction", -60, -15000, 15000]]);
  assert.equal(e.summary[0]!.accruedMinor, 15000 + 20000);
  assert.equal((await send("POST", `/events/hak/trainings/${tPast1}/hours/${U.p1}/correction`, { minutes: 5, reason: "Olmayan hakediş" }, "org")).status, 404);
});

test("defter değişmez: UPDATE/DELETE veritabanında reddedilir", async () => {
  const { payrollLedger, payrollTariffs } = await import("@baun/db"); const { eq } = await import("drizzle-orm");
  const d = app.get(dbh.DB);
  await assert.rejects(d.update(payrollLedger).set({ amountMinor: 1 }).where(eq(payrollLedger.userId, U.tr1!)));
  await assert.rejects(d.delete(payrollLedger));
  await assert.rejects(d.update(payrollTariffs).set({ rateMinor: 1 }));
});

test("ödeme: bakiyeyi aşamaz, kısmi ödeme bakiyeyi düşürür; durum özetle görünür", async () => {
  // tr1 bakiyesi: 22500 + 7500 − 15000 + 20000 = 35000
  const over = await send("POST", "/events/hak/payroll/payments", { userId: U.tr1, amountMinor: 35001 }, "org");
  assert.deepEqual([over.status, (await json<{ code: string; balanceMinor: number }>(over)).balanceMinor], [409, 35000]);
  assert.equal((await send("POST", "/events/hak/payroll/payments", { userId: U.tr1, amountMinor: 10000 }, "tr1")).status, 403);
  assert.equal((await send("POST", "/events/hak/payroll/payments", { userId: U.tr1, amountMinor: 0 }, "org")).status, 400);
  const p = await send("POST", "/events/hak/payroll/payments", { userId: U.tr1, amountMinor: 20000, note: "Havale" }, "org");
  assert.equal(p.status, 201);
  assert.equal((await json<{ balanceMinor: number }>(p)).balanceMinor, 15000);
  const all = await json<{ summary: { name: string; accruedMinor: number; paidMinor: number; balanceMinor: number }[] }>(await send("GET", "/events/hak/payroll", undefined, "org"));
  assert.deepEqual(all.summary.map((s) => [s.name, s.accruedMinor, s.paidMinor, s.balanceMinor]), [["tr1", 35000, 20000, 15000], ["tr2", 10000, 0, 10000]]);
});

test("görüntüleme politikası: eğitmen yalnız kendi hakedişini görür", async () => {
  const me1 = await json<{ summary: { balanceMinor: number }; entries: { kind: string }[] }>(await send("GET", "/events/hak/payroll/me", undefined, "tr1"));
  assert.equal(me1.summary.balanceMinor, 15000);
  assert.equal(me1.entries.filter((e) => e.kind === "payment").length, 1);
  const me2 = await json<{ summary: { balanceMinor: number }; entries: unknown[] }>(await send("GET", "/events/hak/payroll/me", undefined, "tr2"));
  assert.deepEqual([me2.summary.balanceMinor, me2.entries.length], [10000, 1]); // tr1'in satırları görünmez
  assert.equal((await send("GET", "/events/hak/payroll", undefined, "tr1")).status, 403);
  assert.equal((await send("GET", `/events/hak/payroll?userId=${U.tr2}`, undefined, "tr1")).status, 403);
  assert.equal((await send("GET", "/events/hak/payroll/me", undefined, "p1")).status, 403);
  assert.equal((await send("GET", "/events/hak/payroll/me")).status, 401);
});

test("her hakediş işlemi denetim kaydına düşer; arşivde yazma yok", async () => {
  const { auditLog, events } = await import("@baun/db"); const { eq } = await import("drizzle-orm");
  const d = app.get(dbh.DB);
  const actions = (await d.select().from(auditLog)).map((a) => a.action);
  for (const a of ["payroll.tariff.set", "payroll.confirm", "payroll.correct", "payroll.pay"]) assert.ok(actions.includes(a), a);
  await d.update(events).set({ phase: "archive" }).where(eq(events.slug, "hak"));
  assert.equal((await send("POST", "/events/hak/payroll/payments", { userId: U.tr1, amountMinor: 100 }, "org")).status, 409);
  assert.equal((await send("PUT", "/events/hak/payroll/tariffs", { role: "trainer", rateMinor: 1 }, "org")).status, 409);
  assert.equal((await send("GET", "/events/hak/payroll", undefined, "org")).status, 200); // okuma açık
});
