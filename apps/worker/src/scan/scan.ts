import { createHash } from "node:crypto";
import { sql } from "drizzle-orm";
import type { Db } from "@baun/db";
import type { ObjectStore } from "@baun/storage";
import type { Scanner } from "./clamd";

type Row = { id: string; storage_key: string; sha256: string; attempts: number };
export interface ScanOptions { batch?: number; maxAttempts?: number; leaseSeconds?: number; backoffBaseSeconds?: number }

/**
 * Taramayı bekleyen dosyaları tarar. Güvenli varsayılan: tarama hatası "temiz" sayılmaz; dosya `clean` olana kadar kimseye verilmez.
 * Kiralama + üstel bekleme e-posta outbox'ıyla aynı kalıptır. Zararlı dosya depodan silinir, kayıt denetim için kalır.
 */
export async function drainScans(db: Db, store: ObjectStore, scanner: Scanner, opts: ScanOptions = {}) {
  const { batch = 5, maxAttempts = 5, leaseSeconds = 300, backoffBaseSeconds = 30 } = opts;
  const claimed = await db.execute<Row>(sql`
    update files set locked_until = now() + make_interval(secs => ${leaseSeconds})
    where id in (
      select id from files where status = 'pending_scan' and next_attempt_at <= now() and (locked_until is null or locked_until < now())
      order by created_at limit ${batch} for update skip locked)
    returning id, storage_key, sha256, attempts`);
  const out = { clean: 0, infected: 0, retried: 0, failed: 0 };
  for (const f of claimed.rows) {
    try {
      const body = await store.get(f.storage_key);
      if (createHash("sha256").update(body).digest("hex") !== f.sha256) throw Object.assign(new Error("bütünlük (sha256) uyuşmuyor"), { permanent: true });
      const r = await scanner.scan(body);
      if (r.clean) {
        await db.execute(sql`update files set status = 'clean', scanned_at = now(), locked_until = null, last_error = null, attempts = attempts + 1 where id = ${f.id}`);
        out.clean++;
      } else {
        await db.execute(sql`update files set status = 'infected', scan_signature = ${r.signature}, scanned_at = now(), locked_until = null, attempts = attempts + 1 where id = ${f.id}`);
        await store.delete(f.storage_key).catch(() => undefined);
        out.infected++;
      }
    } catch (e) {
      const msg = (e instanceof Error ? e.message : String(e)).slice(0, 300);
      const attempts = f.attempts + 1;
      const permanent = (e as { permanent?: boolean }).permanent === true || /NoSuchKey/.test(msg) || attempts >= maxAttempts;
      await db.execute(sql`
        update files set attempts = ${attempts}, last_error = ${msg}, locked_until = null, status = ${permanent ? "failed" : "pending_scan"},
          next_attempt_at = now() + make_interval(secs => ${backoffBaseSeconds * 2 ** f.attempts}) where id = ${f.id}`);
      permanent ? out.failed++ : out.retried++;
    }
  }
  return out;
}
