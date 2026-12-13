import { Inject, Injectable } from "@nestjs/common";
import { and, desc, eq, lt } from "drizzle-orm";
import { applicationForms, applications, auditLog, files, users } from "@baun/db";
import type { ApplicationInput, CreateFormInput } from "@baun/contracts";
import { sql } from "drizzle-orm";
import { DB, type Db } from "../../common/db.module";

export type FormRow = { id: string; version: number } & CreateFormInput;

/** pg hata kodu 23505 (unique) — drizzle hatayı `cause` içine sarabilir. */
export function uniqueViolation(e: unknown): string | null {
  const c = (e as { cause?: { code?: string; constraint?: string }; code?: string; constraint?: string });
  const code = c?.cause?.code ?? c?.code;
  return code === "23505" ? (c?.cause?.constraint ?? c?.constraint ?? "unique") : null;
}

@Injectable()
export class ApplicationsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async createForm(eventId: string, input: CreateFormInput, actorId: string) {
    return this.db.transaction(async (tx) => {
      // Aynı etkinlikte eş zamanlı iki sürüm aynı numarayı almasın.
      await tx.execute(sql`select 1 from events where id = ${eventId} for update`);
      const [m] = await tx.select({ max: sql<number>`coalesce(max(${applicationForms.version}), 0)::int` }).from(applicationForms).where(eq(applicationForms.eventId, eventId));
      const version = (m?.max ?? 0) + 1;
      await tx.insert(applicationForms).values({ eventId, version, fields: input.fields, faculties: input.faculties, allowedEmailDomains: input.allowedEmailDomains, requireTranscript: input.requireTranscript, createdBy: actorId });
      await tx.insert(auditLog).values({ actorId, eventId, action: "application.form.version", targetType: "form", targetId: String(version) });
      return version;
    });
  }

  async latestForm(eventId: string): Promise<FormRow | null> {
    const [r] = await this.db.select().from(applicationForms).where(eq(applicationForms.eventId, eventId)).orderBy(desc(applicationForms.version)).limit(1);
    return r ? { id: r.id, version: r.version, fields: r.fields as FormRow["fields"], faculties: r.faculties as FormRow["faculties"], allowedEmailDomains: r.allowedEmailDomains, requireTranscript: r.requireTranscript } : null;
  }

  async findUserByEmail(email: string) {
    const [u] = await this.db.select({ id: users.id, emailVerified: users.emailVerified, email: users.email }).from(users).where(eq(sql`lower(${users.email})`, email.toLowerCase()));
    return u ?? null;
  }
  async userById(id: string) {
    const [u] = await this.db.select({ id: users.id, emailVerified: users.emailVerified, email: users.email }).from(users).where(eq(users.id, id));
    return u ?? null;
  }

  async mine(eventId: string, userId: string) {
    const [r] = await this.db.select({ a: applications, f: { id: files.id, name: files.displayName, size: files.size, status: files.status } }).from(applications).leftJoin(files, eq(files.id, applications.transcriptFileId)).where(and(eq(applications.eventId, eventId), eq(applications.userId, userId)));
    return r ? { ...r.a, transcript: r.f?.id ? r.f : null } : null;
  }

  /** Taslak/gönderilmiş başvuruyu yazar. Öğrenci no çakışırsa unique ihlali yukarı fırlar. */
  async save(eventId: string, userId: string, formId: string, input: ApplicationInput) {
    return this.db.transaction(async (tx) => {
      const prev = await tx.select({ status: applications.status, submittedAt: applications.submittedAt }).from(applications).where(and(eq(applications.eventId, eventId), eq(applications.userId, userId))).for("update");
      const cur = prev[0];
      if (cur && cur.status !== "draft" && cur.status !== "submitted") return { locked: true as const };
      const status = input.submit ? "submitted" : (cur?.status ?? "draft");
      const submittedAt = input.submit ? (cur?.submittedAt ?? new Date()) : (cur?.submittedAt ?? null);
      const values = { formId, studentNo: input.studentNo, faculty: input.faculty, department: input.department, answers: input.answers, status, submittedAt };
      const [row] = await tx.insert(applications).values({ eventId, userId, ...values })
        .onConflictDoUpdate({ target: [applications.eventId, applications.userId], set: values }).returning();
      if (input.submit && cur?.status !== "submitted") await tx.insert(auditLog).values({ actorId: userId, eventId, action: "application.submit", targetType: "application", targetId: row!.id });
      return { locked: false as const, row: row! };
    });
  }

  async list(eventId: string, opts: { status?: string; before?: Date; limit: number }) {
    const conds = [eq(applications.eventId, eventId)];
    if (opts.status) conds.push(eq(applications.status, opts.status as never));
    if (opts.before) conds.push(lt(applications.createdAt, opts.before));
    return this.db.select({ id: applications.id, userId: applications.userId, name: users.name, email: users.email, studentNo: applications.studentNo, faculty: applications.faculty, department: applications.department, status: applications.status, submittedAt: applications.submittedAt, createdAt: applications.createdAt })
      .from(applications).innerJoin(users, eq(users.id, applications.userId)).where(and(...conds)).orderBy(desc(applications.createdAt)).limit(opts.limit + 1);
  }
}
