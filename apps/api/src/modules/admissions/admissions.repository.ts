import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { admissionInvitations, applicationScores, applications, auditLog, emailDeliveries, eventRoleAssignments, events, users } from "@baun/db";
import type { DecisionInput, EventSettingsInput, ScoreInput } from "@baun/contracts";
import { DB, type Db } from "../../common/db.module";

const TEMPLATE = { accept: "admission-accepted", waitlist: "admission-waitlisted", reject: "admission-rejected" } as const;
const STATUS = { accept: "accepted", waitlist: "waitlisted", reject: "rejected" } as const;

@Injectable()
export class AdmissionsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async setSettings(eventId: string, input: EventSettingsInput, actorId: string) {
    await this.db.transaction(async (tx) => {
      await tx.update(events).set({ capacity: input.capacity, priorRejectionBonus: input.priorRejectionBonus }).where(eq(events.id, eventId));
      await tx.insert(auditLog).values({ actorId, eventId, action: "event.settings.update", targetType: "event", targetId: eventId, meta: input });
    });
  }

  async score(eventId: string, applicationId: string, scorerId: string, input: ScoreInput) {
    const [a] = await this.db.select({ status: applications.status }).from(applications).where(and(eq(applications.id, applicationId), eq(applications.eventId, eventId)));
    if (!a) throw new NotFoundException("Başvuru bulunamadı.");
    if (a.status === "draft" || a.status === "withdrawn") throw new ConflictException("Taslak başvuru puanlanamaz.");
    const values = { score: input.score, note: input.note ?? null };
    await this.db.insert(applicationScores).values({ applicationId, scorerId, ...values }).onConflictDoUpdate({ target: [applicationScores.applicationId, applicationScores.scorerId], set: values });
  }

  /**
   * Sıralama puanı = puanların ortalaması + (önceki etkinlikte reddedildiyse) ayardaki bonus.
   * Önceki ret: aynı kullanıcı VEYA aynı öğrenci numarası, başka etkinlikte `rejected`.
   */
  async ranking(eventId: string) {
    const r = await this.db.execute<{ id: string; name: string; email: string; student_no: string; status: string; avg_score: number | null; scores: number; prior_rejected: boolean; total: number | null; inv_expires_at: Date | null; inv_response: string | null }>(sql`
      select a.id, u.name, u.email, a.student_no, a.status,
        (select avg(s.score)::float from application_scores s where s.application_id = a.id) as avg_score,
        (select count(*)::int from application_scores s where s.application_id = a.id) as scores,
        pr.prior as prior_rejected, inv.expires_at as inv_expires_at, inv.response as inv_response,
        case when exists (select 1 from application_scores s where s.application_id = a.id)
          then (select avg(s.score)::float from application_scores s where s.application_id = a.id) + case when pr.prior then e.prior_rejection_bonus else 0 end
        end as total
      from applications a
      join users u on u.id = a.user_id
      join events e on e.id = a.event_id
      left join admission_invitations inv on inv.application_id = a.id
      cross join lateral (select exists (
        select 1 from applications p where p.event_id <> a.event_id and p.status = 'rejected' and (p.user_id = a.user_id or p.student_no = a.student_no)
      ) as prior) pr
      where a.event_id = ${eventId} and a.status in ('submitted', 'waitlisted', 'accepted', 'confirmed', 'declined', 'rejected')
      order by total desc nulls last, a.submitted_at asc, a.id asc`);
    return r.rows.map((x) => ({ id: x.id, name: x.name, email: x.email, studentNo: x.student_no, status: x.status, averageScore: x.avg_score, scoreCount: x.scores, priorRejected: x.prior_rejected, total: x.total, invitationExpiresAt: x.inv_expires_at ? new Date(x.inv_expires_at).toISOString() : null, invitationResponse: x.inv_response }));
  }

  /**
   * Karar + (kabulde) kontenjan sayımı + davet + e-posta outbox + denetim: TEK transaction.
   * Etkinlik satırı FOR UPDATE ile kilitlenir; aynı anda gelen son-kontenjan kabullerinden yalnızca biri geçer.
   * Kontenjanı onaylanmış adaylar ile süresi dolmamış onaysız davetler tutar; süresi dolan davet kontenjanı serbest bırakır.
   * Kabul, adayı doğrudan katılımcı yapmaz: katılım, davet bağlantısıyla onaylanınca başlar.
   * E-posta gönderimi hata verse bile kabul korunur: gönderim worker'da, burada yalnız outbox satırı yazılır.
   */
  async decide(eventId: string, applicationId: string, decision: DecisionInput["decision"], actorId: string) {
    return this.db.transaction(async (tx) => {
      const [ev] = await tx.select({ title: events.title, phase: events.phase, capacity: events.capacity }).from(events).where(eq(events.id, eventId)).for("update");
      if (!ev) throw new NotFoundException();
      if (ev.phase !== "selection") throw new ConflictException({ code: "wrong_phase", message: "Karar yalnızca seçim aşamasında verilir." });
      const [a] = await tx.select({ status: applications.status, userId: applications.userId, email: users.email }).from(applications).innerJoin(users, eq(users.id, applications.userId)).where(and(eq(applications.id, applicationId), eq(applications.eventId, eventId))).for("update", { of: applications });
      if (!a) throw new NotFoundException("Başvuru bulunamadı.");
      const next = STATUS[decision];
      const acceptedAlready = a.status === "accepted" || a.status === "confirmed";
      if ((decision === "accept" && acceptedAlready) || a.status === next) return { status: a.status, changed: false };
      if (a.status === "draft" || a.status === "withdrawn") throw new ConflictException({ code: "not_submitted", message: "Başvuru gönderilmemiş." });
      if (acceptedAlready || a.status === "rejected" || a.status === "declined") throw new ConflictException({ code: "final_decision", message: "Kesinleşmiş karar değiştirilemez." });
      let payload: Record<string, unknown> = { eventTitle: ev.title };
      if (decision === "accept") {
        if (ev.capacity === null) throw new ConflictException({ code: "capacity_not_set", message: "Önce kontenjan belirlenmeli." });
        const [c] = await tx.select({ n: sql<number>`count(*)::int` }).from(applications)
          .leftJoin(admissionInvitations, eq(admissionInvitations.applicationId, applications.id))
          .where(and(eq(applications.eventId, eventId), sql`(${applications.status} = 'confirmed' or (${applications.status} = 'accepted' and ${admissionInvitations.expiresAt} > now()))`));
        if ((c?.n ?? 0) >= ev.capacity) throw new ConflictException({ code: "quota_full", message: "Kontenjan dolu." });
        const token = randomBytes(32).toString("base64url");
        await tx.insert(admissionInvitations).values({ applicationId, tokenHash: hashToken(token), expiresAt: sql`now() + interval '7 days'` });
        payload = { ...payload, url: `${process.env.BETTER_AUTH_URL ?? "http://localhost:3000"}/aktivasyon/${token}`, validDays: 7 };
      }
      await tx.update(applications).set({ status: next }).where(eq(applications.id, applicationId));
      await tx.insert(emailDeliveries).values({ to: a.email, template: TEMPLATE[decision], payload });
      await tx.insert(auditLog).values({ actorId, eventId, action: `admission.${decision}`, targetType: "application", targetId: applicationId, meta: { from: a.status } });
      return { status: next, changed: true };
    });
  }

  /** Davet önizlemesi (belirteç sahibi için). Hash ile aranır; belirteç DB'de düz metin tutulmaz. */
  async previewInvitation(token: string) {
    const [r] = await this.db.select({ title: events.title, expiresAt: admissionInvitations.expiresAt, usedAt: admissionInvitations.usedAt, response: admissionInvitations.response, expired: sql<boolean>`${admissionInvitations.expiresAt} <= now()` })
      .from(admissionInvitations).innerJoin(applications, eq(applications.id, admissionInvitations.applicationId)).innerJoin(events, eq(events.id, applications.eventId))
      .where(eq(admissionInvitations.tokenHash, hashToken(token)));
    return r ?? null;
  }

  /**
   * Davete yanıt: tek atomik UPDATE ile belirteç tüketilir (used_at doluysa veya süre dolduysa hiçbir satır dönmez).
   * Onayda katılımcı rolü verilir; ret kontenjanı serbest bırakır.
   */
  async respond(token: string, response: "confirm" | "decline") {
    return this.db.transaction(async (tx) => {
      const [inv] = await tx.update(admissionInvitations)
        .set({ usedAt: sql`now()`, response: response === "confirm" ? "confirmed" : "declined" })
        .where(and(eq(admissionInvitations.tokenHash, hashToken(token)), sql`${admissionInvitations.usedAt} is null and ${admissionInvitations.expiresAt} > now()`))
        .returning({ applicationId: admissionInvitations.applicationId });
      if (!inv) return null;
      const [a] = await tx.select({ eventId: applications.eventId, userId: applications.userId, status: applications.status }).from(applications).where(eq(applications.id, inv.applicationId)).for("update");
      if (!a || a.status !== "accepted") throw new ConflictException({ code: "invitation_invalid", message: "Bu davet artık geçerli değil." });
      const status = response === "confirm" ? "confirmed" : "declined";
      await tx.update(applications).set({ status }).where(eq(applications.id, inv.applicationId));
      if (response === "confirm") await tx.insert(eventRoleAssignments).values({ eventId: a.eventId, userId: a.userId, role: "participant", assignedBy: a.userId }).onConflictDoNothing();
      await tx.insert(auditLog).values({ actorId: a.userId, eventId: a.eventId, action: `admission.${status}`, targetType: "application", targetId: inv.applicationId });
      return { status };
    });
  }
}

export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
