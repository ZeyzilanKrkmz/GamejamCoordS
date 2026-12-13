import { Inject, Injectable } from "@nestjs/common";
import { and, desc, eq, sql } from "drizzle-orm";
import { auditLog, eventThemeVersions, events } from "@baun/db";
import { DB, type Db } from "../../common/db.module";

@Injectable()
export class ThemesRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Yeni sürüm: etkinlik satırı kilitlenir, böylece eş zamanlı iki istek aynı numarayı almaz. */
  async createVersion(eventId: string, input: { theme: Record<string, string>; secretTheme: string; revealAt: Date }, actorId: string) {
    return this.db.transaction(async (tx) => {
      await tx.select({ id: events.id }).from(events).where(eq(events.id, eventId)).for("update");
      const [{ max }] = await tx.select({ max: sql<number>`coalesce(max(${eventThemeVersions.version}), 0)::int` }).from(eventThemeVersions).where(eq(eventThemeVersions.eventId, eventId)) as [{ max: number }];
      const version = max + 1;
      await tx.insert(eventThemeVersions).values({ eventId, version, theme: input.theme, secretTheme: input.secretTheme, revealAt: input.revealAt });
      await tx.insert(auditLog).values({ actorId, eventId, action: "event.theme.version", targetType: "theme_version", targetId: String(version), meta: { revealAt: input.revealAt.toISOString() } });
      return version;
    });
  }

  /** Açılma kararı veritabanı saatiyle (now()) verilir; istemci saati hiç devreye girmez. */
  async latest(eventId: string) {
    const [row] = await this.db
      .select({
        version: eventThemeVersions.version, theme: eventThemeVersions.theme, secretTheme: eventThemeVersions.secretTheme, revealAt: eventThemeVersions.revealAt,
        revealed: sql<boolean>`(${eventThemeVersions.revealAt} is not null and now() >= ${eventThemeVersions.revealAt})`,
      })
      .from(eventThemeVersions)
      .where(and(eq(eventThemeVersions.eventId, eventId)))
      .orderBy(desc(eventThemeVersions.version)).limit(1);
    return row ?? null;
  }
}
