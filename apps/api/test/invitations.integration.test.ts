import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { INestApplication } from "@nestjs/common";
import { startTestDb } from "./harness";

let app: INestApplication, base: string, stopDb: () => Promise<void>, org = "", dbh: typeof import("../src/common/db.module");
const PW = "correct-horse-battery";
const ids: Record<string, string> = {};
const cookieOf = (r: Response) => (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
const send = (method: string, path: string, body?: unknown, cookie = "") =>
  fetch(base + path, { method, headers: { "content-type": "application/json", origin: "http://localhost:3000", cookie }, body: body === undefined ? undefined : JSON.stringify(body) });
const login = async (email: string) => cookieOf(await send("POST", "/auth/sign-in/email", { email, password: PW }));
const decide = (n: string, d: string) => send("POST", `/events/inv-jam/applications/${ids[n]}/decision`, { decision: d }, org);

/** Aday e-postasındaki bağlantıdan belirteci çıkarır (outbox'a yazılan payload). */
const tokenFor = async (email: string) => {
  const { emailDeliveries } = await import("@baun/db"); const { eq, and, desc } = await import("drizzle-orm");
  const [m] = await app.get(dbh.DB).select().from(emailDeliveries).where(and(eq(emailDeliveries.to, email), eq(emailDeliveries.template, "admission-accepted"))).orderBy(desc(emailDeliveries.createdAt)).limit(1);
  return ((m!.payload as { url: string }).url).split("/aktivasyon/")[1]!;
};

before(async () => {
  const db = await startTestDb(54335);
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
  const [ev] = await d.insert(events).values({ slug: "inv-jam", title: "Davet Jam", year: 2026, phase: "selection", capacity: 2 }).returning();
  await d.insert(eventRoleAssignments).values({ eventId: ev!.id, userId: o.id, role: "organizer" });
  const [f] = await d.insert(applicationForms).values({ eventId: ev!.id, version: 1, fields: [], faculties: [], allowedEmailDomains: ["baun.edu.tr"] }).returning();
  let i = 0;
  for (const n of ["ali", "veli", "deniz", "ece"]) {
    const u = await mk(n);
    const [a] = await d.insert(applications).values({ eventId: ev!.id, userId: u.id, formId: f!.id, studentNo: `400${i++}`, faculty: "F", department: "D", answers: {}, status: "submitted", submittedAt: new Date() }).returning();
    ids[n] = a!.id;
  }
  org = await login("org@baun.edu.tr");
});
after(async () => { await app?.close(); await stopDb?.(); });

test("kabul → davet: belirteç yalnız hash olarak saklanır; onaydan önce katılımcı değil", async () => {
  assert.equal((await decide("ali", "accept")).status, 200);
  const token = await tokenFor("ali@baun.edu.tr");
  assert.match(token, /^[A-Za-z0-9_-]{43}$/);
  const { admissionInvitations } = await import("@baun/db");
  const rows = await app.get(dbh.DB).select().from(admissionInvitations);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]!.tokenHash, createHash("sha256").update(token).digest("hex"));
  assert.notEqual(rows[0]!.tokenHash, token);
  assert.equal((await send("GET", "/events/inv-jam/context", undefined, await login("ali@baun.edu.tr"))).status, 404);
});

test("önizleme ve onay: tek kullanımlık; onay katılımcı rolünü verir", async () => {
  const token = await tokenFor("ali@baun.edu.tr");
  const p = await (await send("GET", `/public/invitations/${token}`)).json() as { eventTitle: string; state: string };
  assert.deepEqual([p.eventTitle, p.state], ["Davet Jam", "open"]);
  const ok = await send("POST", `/public/invitations/${token}/respond`, { response: "confirm" });
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { status: "confirmed" });
  const ctx = await (await send("GET", "/events/inv-jam/context", undefined, await login("ali@baun.edu.tr"))).json() as { role: string };
  assert.equal(ctx.role, "participant");
  // aynı bağlantı ikinci kez kullanılamaz
  const again = await send("POST", `/public/invitations/${token}/respond`, { response: "decline" });
  assert.equal(again.status, 409);
  assert.equal(((await again.json()) as { code: string }).code, "invitation_used");
  assert.equal(((await (await send("GET", `/public/invitations/${token}`)).json()) as { state: string }).state, "used");
});

test("geçersiz / uydurma belirteç 404; yanıt doğrulaması", async () => {
  assert.equal((await send("GET", "/public/invitations/kisa")).status, 404);
  assert.equal((await send("GET", `/public/invitations/${"A".repeat(43)}`)).status, 404);
  assert.equal((await send("POST", `/public/invitations/${"A".repeat(43)}/respond`, { response: "confirm" })).status, 404);
  assert.equal((await send("POST", `/public/invitations/${await tokenFor("ali@baun.edu.tr")}/respond`, { response: "belki" })).status, 400);
});

test("ret kontenjanı serbest bırakır; reddeden aday katılımcı olmaz", async () => {
  assert.equal((await decide("veli", "accept")).status, 200); // kontenjan 2: ali (onaylı) + veli (davetli)
  assert.equal(((await (await decide("deniz", "accept")).json()) as { code: string }).code, "quota_full");
  const t = await tokenFor("veli@baun.edu.tr");
  assert.equal((await send("POST", `/public/invitations/${t}/respond`, { response: "decline" })).status, 200);
  assert.equal((await send("GET", "/events/inv-jam/context", undefined, await login("veli@baun.edu.tr"))).status, 404);
  assert.equal((await decide("veli", "reject")).status, 409); // reddeden kesinleşmiş
  assert.equal((await decide("deniz", "accept")).status, 200); // boşalan yer verildi
});

test("süresi dolan davet: yanıtlanamaz ve kontenjanı serbest bırakır", async () => {
  const t = await tokenFor("deniz@baun.edu.tr");
  const { admissionInvitations } = await import("@baun/db"); const { sql } = await import("drizzle-orm");
  await app.get(dbh.DB).update(admissionInvitations).set({ expiresAt: sql`now() - interval '1 minute'` }).where(sql`${admissionInvitations.applicationId} = ${ids.deniz}`);
  const late = await send("POST", `/public/invitations/${t}/respond`, { response: "confirm" });
  assert.equal(late.status, 409);
  assert.equal(((await late.json()) as { code: string }).code, "invitation_expired");
  assert.equal(((await (await send("GET", `/public/invitations/${t}`)).json()) as { state: string }).state, "expired");
  assert.equal((await send("GET", "/events/inv-jam/context", undefined, await login("deniz@baun.edu.tr"))).status, 404);
  assert.equal((await decide("ece", "accept")).status, 200); // ali onaylı + ece; deniz'in süresi dolan yeri boşaldı
  const r = await (await send("GET", "/events/inv-jam/ranking", undefined, org)).json() as { ranking: { name: string; status: string; invitationResponse: string | null }[] };
  assert.deepEqual(r.ranking.filter((x) => ["ali", "veli", "deniz"].includes(x.name)).map((x) => [x.name, x.status, x.invitationResponse]).sort(), [["ali", "confirmed", "confirmed"], ["deniz", "accepted", null], ["veli", "declined", "declined"]]);
});
