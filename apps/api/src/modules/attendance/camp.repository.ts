import { Inject, Injectable } from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { and, asc, eq, gt, inArray, isNull, sql } from "drizzle-orm";
import { attendanceRecords, attendanceSessions, auditLog, eventRoleAssignments, trainingStaff, trainings, users } from "@baun/db";
import type { CreateTrainingInput } from "@baun/contracts";
import { DB, type Db } from "../../common/db.module";

@Injectable()
export class CampRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Tek zaman kaynağı: veritabanı saati (istemci/uygulama saati kullanılmaz). */
  async nowSeconds(): Promise<number> {
    const r = await this.db.execute<{ s: string }>(sql`select extract(epoch from clock_timestamp())::float8 as s`);
    return Number(r.rows[0]!.s);
  }

  /** Atanacak kişilerin bu etkinlikte gerçekten eğitmen/yardımcı eğitmen rolü var mı? */
  async staffRolesOk(eventId: string, userIds: string[]): Promise<boolean> {
    if (userIds.length === 0) return true;
    const rows = await this.db.selectDistinct({ id: eventRoleAssignments.userId }).from(eventRoleAssignments)
      .where(and(eq(eventRoleAssignments.eventId, eventId), isNull(eventRoleAssignments.revokedAt), inArray(eventRoleAssignments.userId, userIds), inArray(eventRoleAssignments.role, ["trainer", "assistant_trainer"])));
    return rows.length === new Set(userIds).size;
  }

  async createTraining(eventId: string, input: CreateTrainingInput, actorId: string) {
    return this.db.transaction(async (tx) => {
      const [t] = await tx.insert(trainings).values({ eventId, title: input.title, description: input.description ?? null, location: input.location ?? null, startsAt: new Date(input.startsAt), endsAt: new Date(input.endsAt), createdBy: actorId }).returning({ id: trainings.id });
      for (const userId of new Set(input.staffIds)) await tx.insert(trainingStaff).values({ trainingId: t!.id, userId });
      await tx.insert(auditLog).values({ actorId, eventId, action: "training.create", targetType: "training", targetId: t!.id });
      return t!.id;
    });
  }

  async listTrainings(eventId: string) {
    const rows = await this.db.select({ t: trainings, staffId: users.id, staffName: users.name }).from(trainings)
      .leftJoin(trainingStaff, eq(trainingStaff.trainingId, trainings.id)).leftJoin(users, eq(users.id, trainingStaff.userId))
      .where(eq(trainings.eventId, eventId)).orderBy(asc(trainings.startsAt), asc(trainings.id));
    const map = new Map<string, { id: string; title: string; description: string | null; location: string | null; startsAt: string; endsAt: string; staff: { id: string; name: string }[] }>();
    for (const r of rows) {
      const e = map.get(r.t.id) ?? { id: r.t.id, title: r.t.title, description: r.t.description, location: r.t.location, startsAt: r.t.startsAt.toISOString(), endsAt: r.t.endsAt.toISOString(), staff: [] };
      if (r.staffId) e.staff.push({ id: r.staffId, name: r.staffName! });
      map.set(r.t.id, e);
    }
    return [...map.values()];
  }

  async training(eventId: string, trainingId: string) {
    const [t] = await this.db.select().from(trainings).where(and(eq(trainings.id, trainingId), eq(trainings.eventId, eventId)));
    return t ?? null;
  }
  async isStaffOf(trainingId: string, userId: string) {
    const [r] = await this.db.select({ id: trainingStaff.id }).from(trainingStaff).where(and(eq(trainingStaff.trainingId, trainingId), eq(trainingStaff.userId, userId)));
    return !!r;
  }

  async openSession(eventId: string, trainingId: string, userId: string, durationMinutes: number, ttl: number) {
    return this.db.transaction(async (tx) => {
      const [s] = await tx.insert(attendanceSessions).values({ eventId, trainingId, openedBy: userId, secret: randomBytes(32).toString("hex"), codeTtlSeconds: ttl, closesAt: sql`now() + make_interval(mins => ${durationMinutes})` }).returning({ id: attendanceSessions.id, closesAt: attendanceSessions.closesAt });
      await tx.insert(auditLog).values({ actorId: userId, eventId, action: "attendance.open", targetType: "attendance_session", targetId: s!.id });
      return s!;
    });
  }

  async session(eventId: string, sessionId: string) {
    const [s] = await this.db.select().from(attendanceSessions).where(and(eq(attendanceSessions.id, sessionId), eq(attendanceSessions.eventId, eventId)));
    return s ?? null;
  }
  async openSessions(eventId: string) {
    return this.db.select().from(attendanceSessions).where(and(eq(attendanceSessions.eventId, eventId), isNull(attendanceSessions.closedAt), gt(attendanceSessions.closesAt, sql`now()`)));
  }
  async close(sessionId: string, actorId: string, eventId: string) {
    await this.db.transaction(async (tx) => {
      await tx.update(attendanceSessions).set({ closedAt: sql`now()` }).where(and(eq(attendanceSessions.id, sessionId), isNull(attendanceSessions.closedAt)));
      await tx.insert(auditLog).values({ actorId, eventId, action: "attendance.close", targetType: "attendance_session", targetId: sessionId });
    });
  }

  /** Mükerrer kayıt UNIQUE(session_id, user_id) ile engellenir; yeni kayıt eklendiyse true. */
  async record(sessionId: string, userId: string, method: "qr" | "code" | "manual", recordedBy: string | null) {
    const r = await this.db.insert(attendanceRecords).values({ sessionId, userId, method, recordedBy }).onConflictDoNothing().returning({ id: attendanceRecords.id });
    return r.length > 0;
  }
  async isParticipant(eventId: string, userId: string) {
    const [r] = await this.db.select({ id: eventRoleAssignments.id }).from(eventRoleAssignments).where(and(eq(eventRoleAssignments.eventId, eventId), eq(eventRoleAssignments.userId, userId), eq(eventRoleAssignments.role, "participant"), isNull(eventRoleAssignments.revokedAt)));
    return !!r;
  }

  async records(sessionId: string) {
    return this.db.select({ userId: users.id, name: users.name, method: attendanceRecords.method, at: attendanceRecords.createdAt }).from(attendanceRecords).innerJoin(users, eq(users.id, attendanceRecords.userId)).where(eq(attendanceRecords.sessionId, sessionId)).orderBy(asc(attendanceRecords.createdAt));
  }

  /** Devam özeti: açılan oturum sayısı içinde kişinin katıldıkları (sayı + yüzde). */
  async summary(eventId: string, userId: string) {
    const sessions = await this.db.select({ id: attendanceSessions.id, title: trainings.title, openedAt: attendanceSessions.openedAt, attended: sql<boolean>`exists (select 1 from attendance_records r where r.session_id = ${attendanceSessions.id} and r.user_id = ${userId})` })
      .from(attendanceSessions).innerJoin(trainings, eq(trainings.id, attendanceSessions.trainingId)).where(eq(attendanceSessions.eventId, eventId)).orderBy(asc(attendanceSessions.openedAt));
    const attended = sessions.filter((s) => s.attended).length;
    return { total: sessions.length, attended, percent: sessions.length ? Math.round((attended / sessions.length) * 100) : null, sessions: sessions.map((s) => ({ sessionId: s.id, training: s.title, openedAt: s.openedAt.toISOString(), attended: s.attended })) };
  }
}
