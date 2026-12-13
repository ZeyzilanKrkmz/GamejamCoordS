import { sql } from "drizzle-orm";
import type { Db } from "@baun/db";
import { PermanentError, render } from "./templates";

export interface Mailer { send(m: { to: string; subject: string; text: string }): Promise<void> }
export interface OutboxOptions { batch?: number; maxAttempts?: number; leaseSeconds?: number; backoffBaseSeconds?: number }

type Row = { id: string; to: string; template: string; payload: unknown; attempts: number };

/**
 * Outbox'tan bekleyen e-postaları gönderir (en az bir kez teslim).
 * 1) Kısa bir transaction'da SKIP LOCKED ile satırlar kiralanır (birden çok worker çakışmaz).
 * 2) SMTP çağrısı transaction DIŞINDA yapılır.
 * 3) Başarı → sent; geçici hata → üstel bekleme; kalıcı hata veya deneme sınırı → failed.
 * Worker kiralamadan sonra çökerse kiralama süresi dolunca satır yeniden alınır.
 */
export async function drainOutbox(db: Db, mailer: Mailer, opts: OutboxOptions = {}): Promise<{ sent: number; retried: number; failed: number }> {
  const { batch = 20, maxAttempts = 5, leaseSeconds = 120, backoffBaseSeconds = 60 } = opts;
  const claimed = await db.execute<Row>(sql`
    update email_deliveries set locked_until = now() + make_interval(secs => ${leaseSeconds})
    where id in (
      select id from email_deliveries
      where status = 'pending' and next_attempt_at <= now() and (locked_until is null or locked_until < now())
      order by created_at limit ${batch} for update skip locked)
    returning id, "to", template, payload, attempts`);
  const out = { sent: 0, retried: 0, failed: 0 };
  for (const row of claimed.rows) {
    try {
      await mailer.send({ to: row.to, ...render(row.template, row.payload) });
      await db.execute(sql`update email_deliveries set status = 'sent', sent_at = now(), attempts = attempts + 1, locked_until = null, last_error = null where id = ${row.id}`);
      out.sent++;
    } catch (e) {
      // Hata metni yalnız tanı içindir; alıcı adresi/ gövde içermesin diye kısaltılır.
      const msg = (e instanceof Error ? e.message : String(e)).slice(0, 300);
      const attempts = row.attempts + 1;
      const permanent = e instanceof PermanentError || attempts >= maxAttempts;
      await db.execute(sql`
        update email_deliveries set attempts = ${attempts}, last_error = ${msg}, locked_until = null,
          status = ${permanent ? "failed" : "pending"},
          next_attempt_at = now() + make_interval(secs => ${backoffBaseSeconds * 2 ** row.attempts})
        where id = ${row.id}`);
      permanent ? out.failed++ : out.retried++;
    }
  }
  return out;
}
