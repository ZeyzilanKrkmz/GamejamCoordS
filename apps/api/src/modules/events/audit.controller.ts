import { Controller, Get, Header, Inject, Query, UseGuards } from "@nestjs/common";
import { desc, eq, lt, and } from "drizzle-orm";
import { auditLog, events } from "@baun/db";
import type { AuditEntry } from "@baun/contracts";
import { SystemAdminGuard } from "../../common/event-access.guard";
import { DB, type Db } from "../../common/db.module";

/** Denetim kaydı yalnız sistem yöneticisine açıktır (yetki matrisi). */
@Controller("system/audit")
@UseGuards(SystemAdminGuard)
export class AuditController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get()
  @Header("Cache-Control", "private, no-store")
  async list(@Query("event") eventSlug?: string, @Query("before") before?: string, @Query("limit") limitRaw?: string): Promise<{ entries: AuditEntry[]; next: string | null }> {
    const limit = Math.min(Math.max(Number(limitRaw) || 50, 1), 200);
    const beforeDate = before ? new Date(before) : null;
    const conds = [];
    if (eventSlug) conds.push(eq(events.slug, eventSlug));
    if (beforeDate && !Number.isNaN(beforeDate.getTime())) conds.push(lt(auditLog.createdAt, beforeDate));
    const rows = await this.db.select({ a: auditLog }).from(auditLog).leftJoin(events, eq(events.id, auditLog.eventId)).where(and(...conds)).orderBy(desc(auditLog.createdAt), desc(auditLog.id)).limit(limit + 1);
    const page = rows.slice(0, limit).map(({ a }) => ({ id: a.id, action: a.action, actorId: a.actorId, eventId: a.eventId, targetType: a.targetType, targetId: a.targetId, meta: a.meta ?? null, createdAt: a.createdAt.toISOString() }));
    return { entries: page, next: rows.length > limit ? page[page.length - 1]!.createdAt : null };
  }
}
