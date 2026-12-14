import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import type { INestApplication } from "@nestjs/common";
import { startTestDb } from "./harness";

let app: INestApplication, base: string, stopDb: () => Promise<void>;
const PW = "correct-horse-battery";
const ids: Record<string, string> = {}; // ad → application id
const cookieOf = (r: Response) => (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
const send = (method: string, path: string, body?: unknown, cookie = "") =>
  fetch(base + path, { method, headers: { "content-type": "application/json", origin: "http://localhost:3000", cookie }, body: body === undefined ? undefined : JSON.stringify(body) });
const login = async (email: string) => cookieOf(await send("POST", "/auth/sign-in/email", { email, password: PW }));
let org = "", dbh: typeof import("../src/common/db.module");

before(async () => {
  const db = await startTestDb(54331);
  stopDb = db.stop;
  Object.assign(process.env, { NODE_ENV: "test", DATABASE_URL: db.url, DATABASE_POOL_MAX: "1", AUTH_SIGNIN_MAX: "1000", BETTER_AUTH_URL: "http://localhost:3000" });
  const { createApp } = await import("../src/app");
  dbh = await import("../src/common/db.module");
  const { AUTH } = await import("../src/common/auth.module");
  const { createUserWithPassword } = await import("@baun/auth");
  const { events, eventRoleAssignments, applicationForms, applications } = await import("@baun/db");
  app = await createApp();
  await app.listen(0);
  base = `http://127.0.0.1:${app.getHttpServer().address().port}/api/v1`;
  const d = app.get(dbh.DB), auth = app.get(AUTH);
  const mk = (n: string) => createUserWithPassword(auth, { email: `${n}@baun.edu.tr`, name: n, password: PW });
  const o = await mk("org");
  const [ev] = await d.insert(events).values({ slug: "sec-jam", title: "Seçim Jam", year: 2026, phase: "application" }).returning();
  const [old] = await d.insert(events).values({ slug: "eski-jam", title: "Eski Jam", year: 2025, phase: "archive" }).returning();
  await d.insert(eventRoleAssignments).values({ eventId: ev!.id, userId: o.id, role: "organizer" });
  const form = (eventId: string) => d.insert(applicationForms).values({ eventId, version: 1, fields: [], faculties: [], allowedEmailDomains: ["baun.edu.tr"] }).returning();
  const [f1] = await form(ev!.id), [f0] = await form(old!.id);
  let i = 0;
  for (const n of ["ali", "veli", "deniz", "taslak"]) {
    const u = await mk(n);
    const [a] = await d.insert(applications).values({ eventId: ev!.id, userId: u.id, formId: f1!.id, studentNo: `100${i++}`, faculty: "F", department: "D", answers: {}, status: n === "taslak" ? "draft" : "submitted", submittedAt: new Date(Date.now() + i) }).returning();
    ids[n] = a!.id;
    if (n === "deniz") // geçen yıl aynı öğrenci numarasıyla reddedilmiş (başka hesap)
      await d.insert(applications).values({ eventId: old!.id, userId: o.id, formId: f0!.id, studentNo: "1002", faculty: "F", department: "D", answers: {}, status: "rejected" });
  }
  org = await login("org@baun.edu.tr");
});
after(async () => { await app?.close(); await stopDb?.(); });

const puan = (value: number, note?: string) => ({ scores: { genel: value }, note });
const GENEL = { criteria: [{ key: "genel", label: "Genel", weight: 100, min: 0, max: 100 }] };
const IKILI = { criteria: [{ key: "motivasyon", label: "Motivasyon", weight: 60, min: 1, max: 5 }, { key: "teknik", label: "Teknik", weight: 40, min: 0, max: 10 }] };

test("kriterler: tanımsızken puan 409; organizatör dışı tanımlayamaz; puandan sonra kilit", async () => {
  const none = await send("PUT", `/events/sec-jam/applications/${ids.ali}/score`, puan(50), org);
  assert.equal(none.status, 409);
  assert.equal(((await none.json()) as { code: string }).code, "criteria_not_set");
  const ali = await login("ali@baun.edu.tr");
  assert.equal((await send("PUT", "/events/sec-jam/criteria", IKILI, ali)).status, 404);
  assert.equal((await send("PUT", "/events/sec-jam/criteria", { criteria: [] }, org)).status, 400);
  assert.equal((await send("PUT", "/events/sec-jam/criteria", IKILI, org)).status, 200);

  const url = `/events/sec-jam/applications/${ids.veli}/score`;
  assert.equal((await send("PUT", url, { scores: { motivasyon: 3 } }, org)).status, 400);
  assert.equal((await send("PUT", url, { scores: { motivasyon: 3, teknik: 5 }, note: "özel" }, org)).status, 200);
  const view = await (await send("GET", "/events/sec-jam/selection", undefined, org)).json() as { criteriaLocked: boolean; candidates: { name: string; total: number; myScores: unknown; myNote: string }[] };
  assert.equal(view.criteriaLocked, true);
  const veli = view.candidates.find((c) => c.name === "veli")!;
  assert.deepEqual([veli.total, veli.myScores, veli.myNote], [50, { motivasyon: 3, teknik: 5 }, "özel"]);
  assert.equal((await send("GET", "/events/sec-jam/selection", undefined, ali)).status, 404);

  const locked = await send("PUT", "/events/sec-jam/criteria", GENEL, org);
  assert.equal(locked.status, 409);
  assert.equal(((await locked.json()) as { code: string }).code, "criteria_locked");

  // Kalan testler tek kriterle ilerler: ikili puanı temizle.
  const { applicationScores } = await import("@baun/db");
  await app.get(dbh.DB).delete(applicationScores);
  assert.equal((await send("PUT", "/events/sec-jam/criteria", GENEL, org)).status, 200);
});

const decide = (name: string, decision: string, c = org) => send("POST", `/events/sec-jam/applications/${ids[name]}/decision`, { decision }, c);

test("yetki: başvuru sahibi puanlayamaz/karar veremez; ayar ve puan doğrulanır", async () => {
  const ali = await login("ali@baun.edu.tr");
  assert.equal((await send("PUT", "/events/sec-jam/settings", { capacity: 5 }, ali)).status, 404); // etkinlikte rolü yok → varlık sızmaz
  assert.equal((await send("PUT", `/events/sec-jam/applications/${ids.ali}/score`, puan(50), org)).status, 200);
  assert.equal((await send("PUT", `/events/sec-jam/applications/${ids.ali}/score`, puan(101), org)).status, 400);
  assert.equal((await send("PUT", `/events/sec-jam/applications/${ids.taslak}/score`, puan(50), org)).status, 409);
  assert.equal((await send("PUT", `/events/sec-jam/applications/yok/score`, puan(50), org)).status, 404);
});

test("sıralama: ortalama + önceki ret bonusu; taslak listede yok", async () => {
  assert.equal((await send("PUT", "/events/sec-jam/settings", { capacity: 1, priorRejectionBonus: 10 }, org)).status, 200);
  await send("PUT", `/events/sec-jam/applications/${ids.ali}/score`, puan(80, "iyi"), org); // ali: 80
  await send("PUT", `/events/sec-jam/applications/${ids.veli}/score`, puan(75), org);            // veli: 75
  await send("PUT", `/events/sec-jam/applications/${ids.deniz}/score`, puan(72), org);           // deniz: 72 + 10 = 82
  const r = await (await send("GET", "/events/sec-jam/ranking", undefined, org)).json() as { ranking: { name: string; total: number; priorRejected: boolean }[] };
  assert.deepEqual(r.ranking.map((x) => [x.name, x.total, x.priorRejected]), [["deniz", 82, true], ["ali", 80, false], ["veli", 75, false]]);
});

test("karar yalnız seçim aşamasında", async () => {
  const r = await decide("deniz", "accept");
  assert.equal(r.status, 409);
  assert.equal(((await r.json()) as { code: string }).code, "wrong_phase");
  const { events } = await import("@baun/db"); const { eq } = await import("drizzle-orm");
  await app.get(dbh.DB).update(events).set({ phase: "selection" }).where(eq(events.slug, "sec-jam"));
});

test("kabul: kontenjan, rol, outbox; dolunca 409 quota_full; yedek → ret; kesinleşmiş karar değişmez", async () => {
  assert.equal((await decide("taslak", "accept")).status, 409);
  const ok = await decide("deniz", "accept");
  assert.equal(ok.status, 200);
  const full = await decide("ali", "accept");
  assert.equal(full.status, 409);
  assert.equal(((await full.json()) as { code: string }).code, "quota_full");
  assert.equal((await decide("ali", "waitlist")).status, 200);
  assert.equal((await decide("deniz", "accept")).status, 200); // idempotent
  assert.equal((await decide("deniz", "reject")).status, 409); // kesinleşmiş
  assert.equal((await send("POST", `/events/sec-jam/applications/${ids.veli}/decision`, { decision: "reject", reason: "Eksik bilgi" }, org)).status, 200);

  // kabul tek başına katılımcı yapmaz: rol, davet onaylanınca verilir
  const c = await login("deniz@baun.edu.tr");
  assert.equal((await send("GET", "/events/sec-jam/context", undefined, c)).status, 404);

  const { emailDeliveries, auditLog } = await import("@baun/db");
  const d = app.get(dbh.DB);
  const mails = (await d.select().from(emailDeliveries)).filter((m) => m.template.startsWith("admission-"));
  assert.deepEqual(mails.map((m) => `${m.template}:${m.to}`).sort(), ["admission-accepted:deniz@baun.edu.tr", "admission-rejected:veli@baun.edu.tr", "admission-waitlisted:ali@baun.edu.tr"]);
  const rows = await d.select().from(auditLog);
  assert.equal((rows.find((a) => a.action === "admission.reject")!.meta as { reason?: string }).reason, "Eksik bilgi");
  const audit = rows.map((a) => a.action);
  assert.ok(audit.includes("admission.accept") && audit.includes("admission.waitlist") && audit.includes("admission.reject"));
});

test("yedek davet: kontenjan artınca yedekten kabul", async () => {
  assert.equal((await decide("ali", "accept")).status, 409);
  assert.equal((await send("PUT", "/events/sec-jam/settings", { capacity: 2 }, org)).status, 200);
  assert.equal((await decide("ali", "accept")).status, 200);
});

test("son kontenjana eş zamanlı iki kabul: yalnız biri geçer", async () => {
  const { applications, events } = await import("@baun/db"); const { eq, and, sql } = await import("drizzle-orm");
  const d = app.get(dbh.DB);
  // kontenjan 3; iki aday daha submitted'a alınır
  await send("PUT", "/events/sec-jam/settings", { capacity: 3 }, org);
  await d.update(applications).set({ status: "submitted" }).where(and(eq(applications.id, ids.veli!)));
  await d.update(applications).set({ status: "submitted", submittedAt: new Date() }).where(eq(applications.id, ids.taslak!));
  const [a, b] = await Promise.all([decide("veli", "accept"), decide("taslak", "accept")]);
  assert.deepEqual([a.status, b.status].sort(), [200, 409]);
  const [n] = await d.select({ n: sql<number>`count(*)::int` }).from(applications).where(and(eq(applications.eventId, (await d.select().from(events).where(eq(events.slug, "sec-jam")))[0]!.id), eq(applications.status, "accepted")));
  assert.equal(n!.n, 3);
});
