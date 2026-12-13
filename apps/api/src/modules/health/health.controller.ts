import { Controller, Get, Inject } from "@nestjs/common";
import { sql } from "drizzle-orm";
import type { HealthResponse } from "@baun/contracts";
import { DB, type Db } from "../../common/db.module";

@Controller("health")
export class HealthController {
  constructor(@Inject(DB) private readonly db: Db) {}
  @Get()
  async check(): Promise<HealthResponse> {
    const ok = await this.db.execute(sql`select 1`).then(() => true, () => false);
    return { status: ok ? "ok" : "degraded", db: ok, time: new Date().toISOString() };
  }
}
