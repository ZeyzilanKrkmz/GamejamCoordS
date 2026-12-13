import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import { createDb, emailDeliveries, type Db } from "@baun/db";
import { drainOutbox, type Mailer } from "../src/email/outbox";
import { startTestDb } from "./harness";

let db: Db, stop: () => Promise<void>, close: () => Promise<void>;
before(async () => {
  const t = await startTestDb(54332);
  const h = createDb(t.url, 1);
  db = h.db; close = () => h.pool.end(); stop = t.stop;
});
after(async () => { await close?.(); await stop?.(); });

const enqueue = async (template: string, payload: unknown, to = "a@baun.edu.tr") => (await db.insert(emailDeliveries).values({ to, template, payload }).returning())[0]!;
const row = async (id: string) => (await db.select().from(emailDeliveries).where(eq(emailDeliveries.id, id)))[0]!;
const okMailer = (log: { to: string; subject: string; text: string }[]): Mailer => ({ send: async (m) => { log.push(m); } });
const FAST = { backoffBaseSeconds: 0 };

test("bekleyen e-posta gönderilir ve sent olur; tekrar çalışınca yeniden gönderilmez", async () => {
  const e = await enqueue("verify-email", { url: "http://x/verify?token=abc" });
  const log: { to: string; subject: string; text: string }[] = [];
  const r = await drainOutbox(db, okMailer(log), FAST);
  assert.equal(r.sent, 1);
  assert.equal(log[0]!.to, "a@baun.edu.tr");
  assert.match(log[0]!.text, /token=abc/);
  const after = await row(e.id);
  assert.deepEqual([after.status, after.attempts, !!after.sentAt], ["sent", 1, true]);
  assert.equal((await drainOutbox(db, okMailer(log), FAST)).sent, 0);
  assert.equal(log.length, 1);
});

test("geçici SMTP hatası: pending kalır, deneme artar; sonra başarılı olur", async () => {
  const e = await enqueue("admission-accepted", { eventTitle: "BAÜN Jam", url: "http://x/aktivasyon/t" });
  let n = 0;
  const flaky: Mailer = { send: async () => { if (n++ < 2) throw new Error("ETIMEDOUT"); } };
  assert.deepEqual(await drainOutbox(db, flaky, FAST), { sent: 0, retried: 1, failed: 0 });
  let r = await row(e.id);
  assert.deepEqual([r.status, r.attempts, r.lastError], ["pending", 1, "ETIMEDOUT"]);
  assert.equal((await drainOutbox(db, flaky, FAST)).retried, 1);
  assert.equal((await drainOutbox(db, flaky, FAST)).sent, 1);
  r = await row(e.id);
  assert.deepEqual([r.status, r.attempts, r.lastError], ["sent", 3, null]);
});

test("üstel bekleme: next_attempt_at gelmeden satır alınmaz", async () => {
  const e = await enqueue("admission-rejected", { eventTitle: "X" });
  const down: Mailer = { send: async () => { throw new Error("ECONNREFUSED"); } };
  await drainOutbox(db, down, { backoffBaseSeconds: 3600 });
  assert.equal((await drainOutbox(db, okMailer([]), { backoffBaseSeconds: 3600 })).sent, 0);
  assert.equal((await row(e.id)).status, "pending");
  await db.update(emailDeliveries).set({ status: "failed" }).where(eq(emailDeliveries.id, e.id)); // sonraki testi etkilemesin
});

test("deneme sınırında failed olur", async () => {
  const e = await enqueue("password-reset", { url: "http://x/r" });
  const down: Mailer = { send: async () => { throw new Error("ECONNREFUSED"); } };
  const o = { ...FAST, maxAttempts: 2 };
  assert.equal((await drainOutbox(db, down, o)).retried, 1);
  assert.equal((await drainOutbox(db, down, o)).failed, 1);
  assert.equal((await row(e.id)).status, "failed");
  assert.deepEqual(await drainOutbox(db, down, o), { sent: 0, retried: 0, failed: 0 });
});

test("bilinmeyen şablon / bozuk payload: yeniden denenmeden kalıcı hata", async () => {
  const a = await enqueue("yok-boyle-sablon", {});
  const b = await enqueue("verify-email", {});
  const r = await drainOutbox(db, okMailer([]), FAST);
  assert.equal(r.failed, 2);
  assert.deepEqual([(await row(a.id)).attempts, (await row(b.id)).attempts], [1, 1]);
});

test("kiralanmış satır başka worker tarafından alınmaz; kiralama dolunca alınır", async () => {
  const e = await enqueue("admission-waitlisted", { eventTitle: "Y" });
  const log: { to: string; subject: string; text: string }[] = [];
  const slow: Mailer = { send: async (m) => { log.push(m); } };
  await db.update(emailDeliveries).set({ lockedUntil: new Date(Date.now() + 60_000) }).where(eq(emailDeliveries.id, e.id));
  assert.equal((await drainOutbox(db, slow, FAST)).sent, 0);
  await db.update(emailDeliveries).set({ lockedUntil: new Date(Date.now() - 1000) }).where(eq(emailDeliveries.id, e.id));
  assert.equal((await drainOutbox(db, slow, FAST)).sent, 1);
});
