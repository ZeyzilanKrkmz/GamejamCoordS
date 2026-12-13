import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { createDb, events, files, users, type Db } from "@baun/db";
import { MemoryStore } from "@baun/storage";
import { drainScans } from "../src/scan/scan";
import type { Scanner } from "../src/scan/clamd";
import { startTestDb } from "./harness";

let db: Db, stop: () => Promise<void>, close: () => Promise<void>, eventId: string, userId: string;
before(async () => {
  const t = await startTestDb(54333);
  const h = createDb(t.url, 1);
  db = h.db; close = () => h.pool.end(); stop = t.stop;
  eventId = (await db.insert(events).values({ slug: "s", title: "S", year: 2026 }).returning())[0]!.id;
  userId = (await db.insert(users).values({ email: "a@baun.edu.tr", name: "A" }).returning())[0]!.id;
});
after(async () => { await close?.(); await stop?.(); });

const store = new MemoryStore();
let n = 0;
const add = async (body: Buffer, sha = createHash("sha256").update(body).digest("hex"), put = true) => {
  const key = `transcripts/${eventId}/k${n++}`;
  if (put) await store.put(key, body, "application/pdf");
  return (await db.insert(files).values({ eventId, ownerId: userId, purpose: "transcript", storageKey: key, displayName: "t.pdf", contentType: "application/pdf", size: body.length, sha256: sha }).returning())[0]!;
};
const row = async (id: string) => (await db.select().from(files).where(eq(files.id, id)))[0]!;
const verdict = (fn: (b: Buffer) => ReturnType<Scanner["scan"]>): Scanner => ({ scan: fn });
const FAST = { backoffBaseSeconds: 0 };

test("temiz dosya: clean olur", async () => {
  const f = await add(Buffer.from("%PDF-1.7 temiz"));
  assert.equal((await drainScans(db, store, verdict(async () => ({ clean: true })), FAST)).clean, 1);
  const r = await row(f.id);
  assert.deepEqual([r.status, !!r.scannedAt], ["clean", true]);
});
test("zararlı dosya: infected, imza kaydedilir, nesne depodan silinir", async () => {
  const f = await add(Buffer.from("%PDF-1.7 EICAR"));
  assert.equal((await drainScans(db, store, verdict(async (b) => (b.includes("EICAR") ? { clean: false, signature: "Eicar-Test-Signature" } : { clean: true })), FAST)).infected, 1);
  const r = await row(f.id);
  assert.deepEqual([r.status, r.scanSignature], ["infected", "Eicar-Test-Signature"]);
  assert.ok(!store.objects.has(f.storageKey));
});
test("tarayıcı çökerse dosya temiz SAYILMAZ: pending kalır; sınırda failed", async () => {
  const f = await add(Buffer.from("%PDF-1.7 x"));
  const down = verdict(async () => { throw new Error("clamd bağlantı hatası"); });
  assert.equal((await drainScans(db, store, down, { ...FAST, maxAttempts: 2 })).retried, 1);
  assert.equal((await row(f.id)).status, "pending_scan");
  assert.equal((await drainScans(db, store, down, { ...FAST, maxAttempts: 2 })).failed, 1);
  assert.equal((await row(f.id)).status, "failed");
});
test("bütünlük: depodaki içerik kayıtlı sha256 ile uyuşmazsa taranmadan failed", async () => {
  const f = await add(Buffer.from("%PDF-1.7 a"), "0".repeat(64));
  let scanned = false;
  await drainScans(db, store, verdict(async () => { scanned = true; return { clean: true }; }), FAST);
  assert.deepEqual([(await row(f.id)).status, scanned], ["failed", false]);
});
test("depoda olmayan nesne: kalıcı hata", async () => {
  const f = await add(Buffer.from("%PDF-1.7 b"), undefined, false);
  assert.equal((await drainScans(db, store, verdict(async () => ({ clean: true })), FAST)).failed, 1);
  assert.equal((await row(f.id)).status, "failed");
});
