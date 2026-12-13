import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import type { INestApplication } from "@nestjs/common";
import { startTestDb } from "./harness";
import type { MemoryStore } from "@baun/storage";

let app: INestApplication, base: string, stopDb: () => Promise<void>, store: MemoryStore;
const PW = "correct-horse-battery";
const cookieOf = (r: Response) => (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
const send = (method: string, path: string, body?: unknown, cookie = "") =>
  fetch(base + path, { method, headers: { "content-type": "application/json", origin: "http://localhost:3000", cookie }, body: body === undefined ? undefined : JSON.stringify(body) });
const login = async (email: string) => cookieOf(await send("POST", "/auth/sign-in/email", { email, password: PW }));
const upload = (cookie: string, bytes: Buffer | string, name = "transkript.pdf", slug = "tr-jam") => {
  const fd = new FormData();
  fd.append("file", new Blob([bytes]), name);
  return fetch(`${base}/events/${slug}/application/transcript`, { method: "POST", headers: { cookie, origin: "http://localhost:3000" }, body: fd });
};
const PDF = Buffer.from("%PDF-1.7\n1 0 obj << >> endobj\n%%EOF");
const APP = { studentNo: "3000001", faculty: "F", department: "D", answers: {}, submit: false };
let ayse = "", can = "", org = "", appId = "", appIdCan = "", dbh: typeof import("../src/common/db.module");

before(async () => {
  const db = await startTestDb(54334);
  stopDb = db.stop;
  Object.assign(process.env, { NODE_ENV: "test", STORAGE_DRIVER: "memory", DATABASE_URL: db.url, DATABASE_POOL_MAX: "1", AUTH_SIGNIN_MAX: "1000", BETTER_AUTH_URL: "http://localhost:3000" });
  const { createApp } = await import("../src/app");
  dbh = await import("../src/common/db.module");
  const { AUTH } = await import("../src/common/auth.module");
  const { STORE } = await import("../src/common/storage.module");
  const { createUserWithPassword } = await import("@baun/auth");
  const { events, eventRoleAssignments, applicationForms, applications } = await import("@baun/db");
  app = await createApp();
  await app.listen(0);
  base = `http://127.0.0.1:${app.getHttpServer().address().port}/api/v1`;
  store = app.get(STORE);
  const d = app.get(dbh.DB), auth = app.get(AUTH);
  const mk = (n: string) => createUserWithPassword(auth, { email: `${n}@baun.edu.tr`, name: n, password: PW, emailVerified: true });
  const [o, a, c, other] = [await mk("org"), await mk("ayse"), await mk("can"), await mk("baska-org")];
  const [ev] = await d.insert(events).values({ slug: "tr-jam", title: "Transkript Jam", year: 2026, phase: "application" }).returning();
  const [ev2] = await d.insert(events).values({ slug: "diger-jam", title: "Diğer", year: 2026, phase: "application" }).returning();
  await d.insert(eventRoleAssignments).values([
    { eventId: ev!.id, userId: o.id, role: "organizer" }, { eventId: ev!.id, userId: a.id, role: "applicant" }, { eventId: ev!.id, userId: c.id, role: "applicant" },
    { eventId: ev2!.id, userId: other.id, role: "organizer" },
  ]);
  const [form] = await d.insert(applicationForms).values({ eventId: ev!.id, version: 1, fields: [], faculties: [{ name: "F", departments: ["D"] }], allowedEmailDomains: ["baun.edu.tr"], requireTranscript: true }).returning();
  const [x] = await d.insert(applications).values({ eventId: ev!.id, userId: a.id, formId: form!.id, studentNo: "3000001", faculty: "F", department: "D", answers: {} }).returning();
  const [y] = await d.insert(applications).values({ eventId: ev!.id, userId: c.id, formId: form!.id, studentNo: "3000002", faculty: "F", department: "D", answers: {} }).returning();
  appId = x!.id; appIdCan = y!.id;
  [ayse, can, org] = [await login("ayse@baun.edu.tr"), await login("can@baun.edu.tr"), await login("org@baun.edu.tr")];
});
after(async () => { await app?.close(); await stopDb?.(); });

test("yükleme doğrulamaları: tür, uzantı uyumu, boş dosya, rol", async () => {
  assert.equal((await upload("", PDF)).status, 401);
  assert.equal((await upload(org, PDF)).status, 403); // organizatör başvuru sahibi değil
  const exe = await upload(ayse, Buffer.from("MZ\x90\x00 zararli"), "transkript.pdf");
  assert.equal(exe.status, 415);
  assert.equal(((await exe.json()) as { code: string }).code, "unsupported_type");
  assert.equal((await upload(ayse, "<html><script>x</script>", "t.html")).status, 415);
  assert.equal((await upload(ayse, PDF, "transkript.png")).status, 415); // uzantı ≠ içerik
  assert.equal((await upload(ayse, Buffer.alloc(0), "t.pdf")).status, 400);
  assert.equal(store.objects.size, 0);
});

test("boyut sınırı: 5 MB üstü reddedilir ve depoya girmez", async () => {
  const big = Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(5 * 1024 * 1024 + 10)]);
  assert.equal((await upload(ayse, big)).status, 413);
  assert.equal(store.objects.size, 0);
});

test("form zorunlu kılıyorsa transkript olmadan gönderim 409", async () => {
  const r = await send("PUT", "/events/tr-jam/application", { ...APP, submit: true }, ayse);
  assert.equal(r.status, 409);
  assert.equal(((await r.json()) as { code: string }).code, "transcript_required");
});

test("yükleme: pending_scan; tarama bitmeden kimse indiremez; geçerli dosya adı yol içermez", async () => {
  const r = await upload(ayse, PDF, "../../etc/transkript.pdf");
  assert.equal(r.status, 201);
  assert.equal(store.objects.size, 1);
  const key = [...store.objects.keys()][0]!;
  assert.match(key, /^transcripts\/[0-9a-f-]{36}\/[0-9a-f-]{36}$/); // kullanıcı girdisi anahtara girmez
  for (const c of [ayse, org]) {
    const g = await send("GET", c === ayse ? "/events/tr-jam/application/transcript" : `/events/tr-jam/applications/${appId}/transcript`, undefined, c);
    assert.equal(g.status, 409);
    assert.equal(((await g.json()) as { code: string }).code, "scan_pending");
  }
  const mine = await (await send("GET", "/events/tr-jam/application", undefined, ayse)).json() as { transcript: { name: string; status: string } };
  assert.deepEqual(mine.transcript, { name: "transkript.pdf", size: PDF.length, status: "pending_scan" });
  assert.equal((await send("PUT", "/events/tr-jam/application", { ...APP, submit: true }, ayse)).status, 200); // yüklü, taramada → gönderilebilir
});

test("worker taraması sonrası: 60 sn'lik imzalı URL; sahibi ve organizatör alır, başkası alamaz", async () => {
  const { drainScans } = await import("../../worker/src/scan/scan");
  const r = await drainScans(app.get(dbh.DB) as never, store, { scan: async () => ({ clean: true }) });
  assert.equal(r.clean, 1);
  const own = await send("GET", "/events/tr-jam/application/transcript", undefined, ayse);
  assert.equal(own.headers.get("cache-control"), "private, no-store");
  const j = await own.json() as { url: string; expiresIn: number };
  assert.equal(j.expiresIn, 60);
  assert.match(j.url, /^memory:\/\/transcripts\//);
  assert.equal((await send("GET", `/events/tr-jam/applications/${appId}/transcript`, undefined, org)).status, 200);
  // IDOR: Can, Ayşe'nin başvurusuna kendi yolundan erişemez; organizatör olmayan org yolunu kullanamaz
  assert.equal((await send("GET", `/events/tr-jam/applications/${appId}/transcript`, undefined, can)).status, 403);
  assert.equal((await send("GET", "/events/tr-jam/application/transcript", undefined, can)).status, 404); // Can'ın kendi dosyası yok
  // başka etkinliğin organizatörü: etkinlik varlığı bile sızmaz
  const { createUserWithPassword } = await import("@baun/auth");
  void createUserWithPassword;
  const other = await login("baska-org@baun.edu.tr");
  assert.equal((await send("GET", `/events/tr-jam/applications/${appId}/transcript`, undefined, other)).status, 404);
  // organizatörün başvuru kimliğini başka etkinlik yoluyla kullanması
  assert.equal((await send("GET", `/events/diger-jam/applications/${appId}/transcript`, undefined, other)).status, 404);
});

test("organizatör erişimi denetim kaydına düşer", async () => {
  const { auditLog } = await import("@baun/db");
  const actions = (await app.get(dbh.DB).select().from(auditLog)).map((a) => a.action);
  assert.ok(actions.includes("file.upload"));
  assert.ok(actions.includes("application.transcript.view"));
});

test("zararlı dosya: infected olur, kimseye verilmez ve gönderim engellenir; yeniden yükleme çalışır", async () => {
  const { drainScans } = await import("../../worker/src/scan/scan");
  assert.equal((await upload(can, Buffer.from("%PDF-1.4 EICAR"), "t.pdf")).status, 201);
  await drainScans(app.get(dbh.DB) as never, store, { scan: async (b) => (b.includes("EICAR") ? { clean: false, signature: "Eicar-Test-Signature" } : { clean: true }) });
  for (const [path, c] of [["/events/tr-jam/application/transcript", can], [`/events/tr-jam/applications/${appIdCan}/transcript`, org]] as const) {
    const g = await send("GET", path, undefined, c);
    assert.equal(g.status, 409);
    assert.equal(((await g.json()) as { code: string }).code, "file_rejected");
  }
  const blocked = await send("PUT", "/events/tr-jam/application", { ...APP, studentNo: "3000002", submit: true }, can);
  assert.equal(((await blocked.json()) as { code: string }).code, "transcript_required");
  assert.equal((await upload(can, PDF, "temiz.pdf")).status, 201);
  assert.equal((await send("PUT", "/events/tr-jam/application", { ...APP, studentNo: "3000002", submit: true }, can)).status, 200);
});

test("dönem kapanınca yükleme 409", async () => {
  const { events } = await import("@baun/db"); const { eq } = await import("drizzle-orm");
  await app.get(dbh.DB).update(events).set({ phase: "selection" }).where(eq(events.slug, "tr-jam"));
  assert.equal((await upload(ayse, PDF)).status, 409);
});
