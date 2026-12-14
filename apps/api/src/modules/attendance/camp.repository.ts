import { Inject, Injectable } from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { and, asc, eq, gt, inArray, isNull, lte, sql } from "drizzle-orm";
import { attendanceRecords, attendanceSessions, auditLog, eventRoleAssignments, trainingStaff, trainings, users } from "@baun/db";
import type { AttendanceStatus, CreateTrainingInput } from "@baun/contracts";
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
      // Süresi dolup elle kapatılmamış oturum "tek açık oturum" kısıtını sonsuza dek tutmasın.
      await tx.update(attendanceSessions).set({ closedAt: sql`closes_at` })
        .where(and(eq(attendanceSessions.trainingId, trainingId), isNull(attendanceSessions.closedAt), lte(attendanceSessions.closesAt, sql`now()`)));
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
  /**
   * Elle durum değişikliği; kayıt ve denetim satırı aynı işlemde yazılır. Kayıt yoksa önceki durum `absent`.
   * Oturum satırı kilitlenir: eşzamanlı eğitmen değişikliği ve katılımcı check-in'i (FK kilidi) sıraya girer,
   * böylece denetimdeki "önceki durum" doğrudur. Durum değişmiyorsa false.
   */
  async setStatus(eventId: string, sessionId: string, userId: string, to: AttendanceStatus, reason: string, actorId: string) {
    return this.db.transaction(async (tx) => {
      await tx.select({ id: attendanceSessions.id }).from(attendanceSessions).where(eq(attendanceSessions.id, sessionId)).for("update");
      const [prev] = await tx.select().from(attendanceRecords).where(and(eq(attendanceRecords.sessionId, sessionId), eq(attendanceRecords.userId, userId)));
      const from = prev?.status ?? "absent";
      if (from === to) return false;
      const change = { status: to, method: "manual", recordedBy: actorId };
      await tx.insert(attendanceRecords).values({ sessionId, userId, ...change }).onConflictDoUpdate({ target: [attendanceRecords.sessionId, attendanceRecords.userId], set: change });
      await tx.insert(auditLog).values({ actorId, eventId, action: "attendance.manual", targetType: "attendance_session", targetId: sessionId, meta: { userId, from, to, reason, previousMethod: prev?.method ?? null, previousAt: prev?.createdAt.toISOString() ?? null } });
      return true;
    });
  }
  async isParticipant(eventId: string, userId: string) {
    const [r] = await this.db.select({ id: eventRoleAssignments.id }).from(eventRoleAssignments).where(and(eq(eventRoleAssignments.eventId, eventId), eq(eventRoleAssignments.userId, userId), eq(eventRoleAssignments.role, "participant"), isNull(eventRoleAssignments.revokedAt)));
    return !!r;
  }

  async records(sessionId: string) {
    return this.db.select({ userId: users.id, name: users.name, method: attendanceRecords.method, status: attendanceRecords.status, at: attendanceRecords.createdAt }).from(attendanceRecords).innerJoin(users, eq(users.id, attendanceRecords.userId)).where(eq(attendanceRecords.sessionId, sessionId)).orderBy(asc(attendanceRecords.createdAt));
  }

  private isOpen(eventId: string) {
    return and(eq(attendanceSessions.eventId, eventId), isNull(attendanceSessions.closedAt), gt(attendanceSessions.closesAt, sql`now()`));
  }
  /** `staffId` verilirse yalnız o kişinin atandığı eğitimler. */
  private assignedTo(staffId: string | null) {
    return staffId ? sql`exists (select 1 from training_staff ts where ts.training_id = ${trainings.id} and ts.user_id = ${staffId})` : undefined;
  }

  async openSessionsFor(eventId: string, staffId: string | null) {
    const rows = await this.db.select({
      sessionId: attendanceSessions.id, trainingId: trainings.id, title: trainings.title, closesAt: attendanceSessions.closesAt,
      presentCount: sql<number>`(select count(*)::int from attendance_records r where r.session_id = "attendance_sessions"."id" and r.status = 'present')`,
      expectedCount: sql<number>`(select count(*)::int from event_role_assignments a where a.event_id = ${eventId} and a.role = 'participant' and a.revoked_at is null)`,
    }).from(attendanceSessions).innerJoin(trainings, eq(trainings.id, attendanceSessions.trainingId))
      .where(and(this.isOpen(eventId), this.assignedTo(staffId))).orderBy(asc(attendanceSessions.openedAt));
    return rows.map((r) => ({ ...r, closesAt: r.closesAt.toISOString() }));
  }

  async manageableTrainings(eventId: string, staffId: string | null) {
    const rows = await this.db.select({ id: trainings.id, title: trainings.title, startsAt: trainings.startsAt }).from(trainings)
      .where(and(eq(trainings.eventId, eventId), this.assignedTo(staffId))).orderBy(asc(trainings.startsAt), asc(trainings.id));
    return rows.map((r) => ({ ...r, startsAt: r.startsAt.toISOString() }));
  }

  async activeSessions(eventId: string, userId: string) {
    const rows = await this.db.select({ sessionId: attendanceSessions.id, title: trainings.title, joinedAt: attendanceRecords.createdAt })
      .from(attendanceSessions).innerJoin(trainings, eq(trainings.id, attendanceSessions.trainingId))
      .leftJoin(attendanceRecords, and(eq(attendanceRecords.sessionId, attendanceSessions.id), eq(attendanceRecords.userId, userId), eq(attendanceRecords.status, "present")))
      .where(this.isOpen(eventId)).orderBy(asc(attendanceSessions.openedAt));
    return rows.map((r) => ({ ...r, joinedAt: r.joinedAt?.toISOString() ?? null }));
  }

  async nextTraining(eventId: string) {
    const [t] = await this.db.select({ title: trainings.title, startsAt: trainings.startsAt }).from(trainings)
      .where(and(eq(trainings.eventId, eventId), gt(trainings.startsAt, sql`now()`))).orderBy(asc(trainings.startsAt)).limit(1);
    return t ? { title: t.title, startsAt: t.startsAt.toISOString() } : null;
  }

  async absentParticipants(eventId: string, sessionId: string) {
    return this.db.select({ userId: users.id, name: users.name }).from(eventRoleAssignments).innerJoin(users, eq(users.id, eventRoleAssignments.userId))
      .where(and(eq(eventRoleAssignments.eventId, eventId), eq(eventRoleAssignments.role, "participant"), isNull(eventRoleAssignments.revokedAt),
        sql`not exists (select 1 from attendance_records r where r.session_id = ${sessionId} and r.user_id = ${users.id})`))
      .orderBy(asc(users.name), asc(users.id));
  }

  /** Katılımcıya gösterilecek makbuz: oturum adı ve ilk kayıt saati. */
  async receipt(sessionId: string, userId: string) {
    const [r] = await this.db.select({ sessionName: trainings.title, at: attendanceRecords.createdAt, status: attendanceRecords.status }).from(attendanceRecords)
      .innerJoin(attendanceSessions, eq(attendanceSessions.id, attendanceRecords.sessionId)).innerJoin(trainings, eq(trainings.id, attendanceSessions.trainingId))
      .where(and(eq(attendanceRecords.sessionId, sessionId), eq(attendanceRecords.userId, userId)));
    return { sessionName: r!.sessionName, at: r!.at.toISOString(), status: r!.status };
  }

  /** Devam özeti: açılan oturum sayısı içinde kişinin katıldıkları (sayı + yüzde). */
  async summary(eventId: string, userId: string) {
    const sessions = await this.db.select({ id: attendanceSessions.id, title: trainings.title, openedAt: attendanceSessions.openedAt, status: sql<AttendanceStatus | null>`(select r.status from attendance_records r where r.session_id = "attendance_sessions"."id" and r.user_id = ${userId})` })
      .from(attendanceSessions).innerJoin(trainings, eq(trainings.id, attendanceSessions.trainingId)).where(eq(attendanceSessions.eventId, eventId)).orderBy(asc(attendanceSessions.openedAt));
    const attended = sessions.filter((s) => s.status === "present").length;
    return { total: sessions.length, attended, percent: sessions.length ? Math.round((attended / sessions.length) * 100) : null, sessions: sessions.map((s) => ({ sessionId: s.id, training: s.title, openedAt: s.openedAt.toISOString(), attended: s.status === "present", status: s.status })) };
  }
}
