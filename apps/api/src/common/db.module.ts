import { Global, Module, type OnApplicationShutdown, Inject } from "@nestjs/common";
import { createDb, type Db } from "@baun/db";
import type { Pool } from "pg";

export const DB = Symbol("DB");
const POOL = Symbol("POOL");

@Global()
@Module({
  providers: [
    { provide: POOL, useFactory: () => createDb(process.env.DATABASE_URL ?? "postgres://baun:baun@localhost:5432/baun", Number(process.env.DATABASE_POOL_MAX ?? 10)) },
    { provide: DB, useFactory: (h: { db: Db }) => h.db, inject: [POOL] },
  ],
  exports: [DB, POOL],
})
export class DbModule implements OnApplicationShutdown {
  constructor(@Inject(POOL) private readonly h: { pool: Pool }) {}
  async onApplicationShutdown() { await this.h.pool.end(); }
}
export type { Db };
