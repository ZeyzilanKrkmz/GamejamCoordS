import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import type { INestApplication } from "@nestjs/common";
import { startTestDb } from "./harness";

let app: INestApplication, base: string, stopDb: () => Promise<void>, dbh: typeof import("../src/common/db.module");
const PW = "correct-horse-battery";
const U: Record<string, string> = {}; // ad → user id
const C: Record<string, string> = {}; // ad → cookie
let trainingA = "", trainingB = "", sessionA = "";
const cookieOf = (r: Response) => (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
const send = (method: string, path: string, body?: unknown, who = "") =>
  fetch(base + path, { method, headers: { "content-type": "application/json", origin: "http://localhost:3000", cookie: C[who] ?? "" }, body: body === undefined ? undefined : JSON.stringify(body) });
const json = async <T>(r: Response) => (await r.json()) as T;
const read = async <T>(path: string, who: string) => json<T>(await send("GET", `/events/kamp/attendance/${path}`, undefined, who));
const openFor = (who: string) => read<Staff>("open-sessions", who);
const activeFor = (who: string) => read<Mine>("active", who);

type Staff = { sessions: { sessionId: string; trainingId: string; title: string; presentCount: number; expectedCount: number; closesAt: string }[]; trainings: { id: string; title: string }[] };
type Mine = { sessions: { sessionId: string; title: string; joinedAt: string | null }[]; next: { title: string; startsAt: string } | null };

before(async () => {
  const db = await startTestDb(54338);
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
  const roles: Record<string, string> = { org: "organizer", tr1: "trainer", tr2: "assistant_trainer", p1: "participant", p2: "participant", app1: "applicant" };
  for (const [n, role] of Object.entries(roles)) {
    const u = await createUserWithPassword(auth, { email: `${n}@baun.edu.tr`, name: n, password: PW });
    U[n] = u.id;
    await d.insert(eventRoleAssignments).values({ eventId: ev!.id, userId: u.id, role: role as never });
  }
  for (const n of Object.keys(roles)) C[n] = cookieOf(await send("POST", "/auth/sign-in/email", { email: `${n}@baun.edu.tr`, password: PW }));

  const at = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString();
  const create = async (title: string, staff: string) =>
    (await json<{ id: string }>(await send("POST", "/events/kamp/trainings", { title, startsAt: at(24), endsAt: at(25), staffIds: [U[staff]] }, "org"))).id;
  trainingA = await create("Unity", "tr1");
  trainingB = await create("Level Design", "tr2");
});
after(async () => { await app?.close(); await stopDb?.(); });

test("açık oturum yokken personel yönetebildiği eğitimleri, katılımcı sonraki eğitimi görür", async () => {
  const tr1 = await openFor("tr1");
  assert.deepEqual(tr1.sessions, []);
  assert.deepEqual(tr1.trainings.map((t) => t.title), ["Unity"]);
  assert.deepEqual((await openFor("org")).trainings.map((t) => t.title).sort(), ["Level Design", "Unity"]);
  const p = await activeFor("p1");
  assert.deepEqual(p.sessions, []);
  assert.ok(p.next?.title);
  for (const path of ["active", "open-sessions"]) {
    assert.equal((await send("GET", `/events/kamp/attendance/${path}`, undefined, "app1")).status, 403);
    assert.equal((await send("GET", `/events/kamp/attendance/${path}`)).status, 401);
  }
  assert.equal((await send("GET", "/events/kamp/attendance/open-sessions", undefined, "p1")).status, 403);
  assert.equal((await send("GET", "/events/kamp/attendance/active", undefined, "tr1")).status, 403);
});

test("açık oturum sayılarıyla; atanmamış eğitmen başkasının oturumunu görmez", async () => {
  sessionA = (await json<{ sessionId: string }>(await send("POST", `/events/kamp/trainings/${trainingA}/attendance/open`, {}, "tr1"))).sessionId;
  const [s] = (await openFor("tr1")).sessions;
  assert.deepEqual([s?.sessionId, s?.title, s?.presentCount, s?.expectedCount], [sessionA, "Unity", 0, 2]);
  assert.deepEqual((await openFor("tr2")).sessions, []);
  assert.equal((await openFor("org")).sessions.length, 1);
  const p = await activeFor("p1");
  assert.deepEqual(p.sessions.map((x) => [x.sessionId, x.title, x.joinedAt]), [[sessionA, "Unity", null]]);
  assert.ok(!JSON.stringify(p).includes("secret"));
});

test("checkin yanıtı oturum adı ve saati döner; mükerrer yanıtta ilk kayıt saati var", async () => {
  const { code } = await json<{ code: string }>(await send("GET", `/events/kamp/attendance/${sessionA}/code`, undefined, "tr1"));
  const ok = await send("POST", "/events/kamp/attendance/checkin", { code }, "p1");
  assert.equal(ok.status, 201);
  const first = await json<{ ok: boolean; sessionName: string; at: string }>(ok);
  assert.equal(first.sessionName, "Unity");
  assert.ok(!Number.isNaN(Date.parse(first.at)));
  const dup = await send("POST", "/events/kamp/attendance/checkin", { code }, "p1");
  assert.equal(dup.status, 409);
  const body = await json<{ code: string; sessionName: string; firstAt: string }>(dup);
  assert.deepEqual([body.code, body.sessionName, body.firstAt], ["already_checked_in", "Unity", first.at]);
  assert.equal((await activeFor("p1")).sessions[0]?.joinedAt, first.at);
});

test("records, henüz katılmamış katılımcıları da verir (elle ekleme için)", async () => {
  const r = await json<{ records: { name: string }[]; absent: { userId: string; name: string }[] }>(await send("GET", `/events/kamp/attendance/${sessionA}/records`, undefined, "tr1"));
  assert.deepEqual(r.records.map((x) => x.name), ["p1"]);
  assert.deepEqual(r.absent, [{ userId: U.p2, name: "p2" }]);
});

type Records = { records: { userId: string; status: string; method: string }[]; absent: { userId: string }[] };
const manual = (who: string, userId: string | undefined, status: string, reason?: string) =>
  send("POST", `/events/kamp/attendance/${sessionA}/manual`, { userId, status, reason }, who);
const recordsOf = async () => json<Records>(await send("GET", `/events/kamp/attendance/${sessionA}/records`, undefined, "tr1"));
const auditOf = async () => {
  const { auditLog } = await import("@baun/db"); const { asc, eq } = await import("drizzle-orm");
  return app.get(dbh.DB).select().from(auditLog).where(eq(auditLog.action, "attendance.manual")).orderBy(asc(auditLog.createdAt));
};

test("elle değişiklik gerekçe ve geçerli durum ister; reddedilen istek denetime yazılmaz", async () => {
  assert.equal((await manual("tr1", U.p2, "excused")).status, 400);
  assert.equal((await manual("tr1", U.p2, "excused", "  ab  ")).status, 400);
  assert.equal((await manual("tr1", U.p2, "late", "Geç geldi, izinli")).status, 400);
  assert.equal((await manual("tr2", U.p2, "excused", "Sağlık raporu var")).status, 403);
  const same = await manual("tr1", U.p2, "absent", "Zaten katılmamıştı");
  assert.deepEqual([same.status, (await json<{ code: string }>(same)).code], [409, "no_change"]);
  assert.equal((await auditOf()).length, 0);
});

test("elle değişiklik kişi, önceki ve yeni durum ile gerekçeyi denetime yazar", async () => {
  assert.equal((await manual("tr1", U.p2, "excused", "Sağlık raporu var")).status, 201);
  assert.equal((await manual("org", U.p1, "absent", "Sınıfta değildi")).status, 201);
  assert.deepEqual((await auditOf()).map((a) => {
    const m = a.meta as { userId: string; from: string; to: string; reason: string; previousMethod: string | null };
    return [a.actorId, a.targetId, m.userId, m.from, m.to, m.reason, m.previousMethod];
  }), [
    [U.tr1, sessionA, U.p2, "absent", "excused", "Sağlık raporu var", null],
    [U.org, sessionA, U.p1, "present", "absent", "Sınıfta değildi", "code"],
  ]);
  const r = await recordsOf();
  assert.deepEqual(r.records.map((x) => [x.userId, x.status, x.method]).sort(), [[U.p1, "absent", "manual"], [U.p2, "excused", "manual"]].sort());
  assert.deepEqual(r.absent, []);
  assert.equal((await openFor("tr1")).sessions[0]?.presentCount, 0);
});

test("eğitmenin belirlediği durum katılımcının kodla yazmasını engeller ve özete yansır", async () => {
  const { code } = await json<{ code: string }>(await send("GET", `/events/kamp/attendance/${sessionA}/code`, undefined, "tr1"));
  const res = await send("POST", "/events/kamp/attendance/checkin", { code }, "p1");
  assert.deepEqual([res.status, (await json<{ code: string }>(res)).code], [409, "status_overridden"]);
  assert.equal((await activeFor("p1")).sessions[0]?.joinedAt, null);
  const mine = await json<{ attended: number; percent: number; sessions: { attended: boolean; status: string | null }[] }>(await send("GET", "/events/kamp/attendance/me", undefined, "p2"));
  assert.deepEqual([mine.attended, mine.percent, mine.sessions.map((s) => [s.attended, s.status])], [0, 0, [[false, "excused"]]]);
  assert.equal((await manual("tr1", U.p1, "present", "Yanlış işaretlenmiş")).status, 201);
  assert.equal((await openFor("tr1")).sessions[0]?.presentCount, 1);
});

test("süresi dolan oturum listeden düşer ve aynı eğitimde yeniden yoklama açılabilir", async () => {
  const { attendanceSessions } = await import("@baun/db"); const { eq, sql } = await import("drizzle-orm");
  await app.get(dbh.DB).update(attendanceSessions).set({ closesAt: sql`now() - interval '1 minute'` }).where(eq(attendanceSessions.id, sessionA));
  assert.deepEqual((await openFor("tr1")).sessions, []);
  assert.equal((await send("POST", `/events/kamp/trainings/${trainingA}/attendance/open`, {}, "tr1")).status, 201);
  assert.equal((await openFor("tr1")).sessions.length, 1);
  assert.ok(trainingB);
});

test("kamp dışı aşamada açık oturum listeleri boş döner", async () => {
  const { events } = await import("@baun/db"); const { eq } = await import("drizzle-orm");
  await app.get(dbh.DB).update(events).set({ phase: "jam" }).where(eq(events.slug, "kamp"));
  assert.deepEqual(await openFor("tr1"), { sessions: [], trainings: [] });
  assert.deepEqual(await activeFor("p1"), { sessions: [], next: null });
  await app.get(dbh.DB).update(events).set({ phase: "archive" }).where(eq(events.slug, "kamp"));
  assert.equal((await manual("org", U.p2, "present", "Arşivde değişiklik")).status, 409);
});
