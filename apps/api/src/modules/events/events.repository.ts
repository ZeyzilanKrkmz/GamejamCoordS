import { Inject, Injectable } from "@nestjs/common";
import { and, eq, isNull, sql } from "drizzle-orm";
import { auditLog, eventRoleAssignments, events } from "@baun/db";
import type { EventRole } from "@baun/contracts";
import { DB, type Db } from "../../common/db.module";
import type { EventAccess } from "../../common/session";
import type { EventAccessRepo } from "../../common/event-access.guard";

@Injectable()
export class EventsRepository implements EventAccessRepo {
  constructor(@Inject(DB) private readonly db: Db) {}

  async findAccess(slug: string, userId: string): Promise<EventAccess | null> {
    const rows = await this.db
      .select({ id: events.id, slug: events.slug, title: events.title, phase: events.phase, role: eventRoleAssignments.role })
      .from(events)
      .innerJoin(eventRoleAssignments, and(eq(eventRoleAssignments.eventId, events.id), eq(eventRoleAssignments.userId, userId), isNull(eventRoleAssignments.revokedAt)))
      .where(eq(events.slug, slug));
    const first = rows[0];
    if (!first) return null;
    return { eventId: first.id, slug: first.slug, title: first.title, phase: first.phase, roles: rows.map((r) => r.role) };
  }

  async lobby(userId: string) {
    const rows = await this.db
      .select({ id: events.id, slug: events.slug, title: events.title, year: events.year, phase: events.phase, startsAt: events.startsAt, role: eventRoleAssignments.role })
      .from(eventRoleAssignments)
      .innerJoin(events, eq(events.id, eventRoleAssignments.eventId))
      .where(and(eq(eventRoleAssignments.userId, userId), isNull(eventRoleAssignments.revokedAt)));
    const byEvent = new Map<string, { id: string; slug: string; title: string; year: number; phase: typeof rows[number]["phase"]; startsAt: Date | null; roles: EventRole[] }>();
    for (const r of rows) {
      const e = byEvent.get(r.id) ?? { id: r.id, slug: r.slug, title: r.title, year: r.year, phase: r.phase, startsAt: r.startsAt, roles: [] };
      e.roles.push(r.role);
      byEvent.set(r.id, e);
    }
    return [...byEvent.values()];
  }

  /** Etkinlik + ilk denetim kaydı tek transaction'da. */
  async createEvent(input: { slug: string; title: string; year: number }, actorId: string) {
    return this.db.transaction(async (tx) => {
      const [row] = await tx.insert(events).values({ ...input, createdBy: actorId }).onConflictDoNothing({ target: events.slug }).returning();
      if (!row) return null;
      await tx.insert(auditLog).values({ actorId, eventId: row.id, action: "event.create", targetType: "event", targetId: row.id });
      return row;
    });
  }

  /** Rol ataması + denetim kaydı aynı transaction; aynı aktif rol tekrar atanırsa false. */
  async assignRole(eventId: string, userId: string, role: EventRole, actorId: string) {
    return this.db.transaction(async (tx) => {
      const inserted = await tx.insert(eventRoleAssignments).values({ eventId, userId, role, assignedBy: actorId }).onConflictDoNothing().returning({ id: eventRoleAssignments.id });
      if (inserted.length === 0) return false;
      await tx.insert(auditLog).values({ actorId, eventId, action: "event.role.assign", targetType: "user", targetId: userId, meta: { role } });
      return true;
    });
  }

  async findBySlug(slug: string) {
    const [row] = await this.db.select({ id: events.id, slug: events.slug, title: events.title, phase: events.phase }).from(events).where(eq(events.slug, slug));
    return row ?? null;
  }

  async serverNow(): Promise<Date> {
    const r = await this.db.execute<{ now: Date }>(sql`select now() as now`);
    return new Date(r.rows[0]!.now);
  }
}
