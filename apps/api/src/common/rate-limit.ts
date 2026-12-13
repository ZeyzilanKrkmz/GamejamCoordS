import { HttpException, Inject, Injectable } from "@nestjs/common";
import { sql } from "drizzle-orm";
import { DB, type Db } from "./db.module";

/** Better Auth yolları dışındaki herkese açık uçlar için PostgreSQL tabanlı sabit pencere sayacı (Redis yok). */
@Injectable()
export class RateLimiter {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Sınır aşılırsa 429 (Retry-After saniye cinsinden) fırlatır. Sayım tek atomik upsert'tir. */
  async hit(key: string, windowSeconds: number, max: number): Promise<void> {
    const windowMs = windowSeconds * 1000;
    const r = await this.db.execute<{ count: number; started: string }>(sql`
      with now_ms as (select (extract(epoch from clock_timestamp()) * 1000)::bigint as v)
      insert into rate_limits (key, count, last_request)
      select ${key}, 1, v from now_ms
      on conflict (key) do update set
        count = case when rate_limits.last_request <= (select v from now_ms) - ${windowMs} then 1 else rate_limits.count + 1 end,
        last_request = case when rate_limits.last_request <= (select v from now_ms) - ${windowMs} then (select v from now_ms) else rate_limits.last_request end
      returning count, last_request as started`);
    const row = r.rows[0]!;
    if (row.count > max) {
      const retry = Math.max(1, Math.ceil((Number(row.started) + windowMs - Date.now()) / 1000));
      throw new HttpException({ code: "rate_limited", message: "Çok fazla deneme. Lütfen biraz sonra tekrar deneyin.", retryAfter: retry }, 429);
    }
  }
}
