import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, desc, eq, isNull, sql, inArray } from "drizzle-orm";
import { auditLog, eventRoleAssignments, events, payrollLedger, payrollTariffs, trainingStaff, trainings, users } from "@baun/db";
import { accrualAmount, type CorrectionInput, type PaymentInput, type SetTariffInput } from "@baun/contracts";
import { DB, type Db } from "../../common/db.module";

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

@Injectable()
export class PayrollRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Defter yazan tüm işlemler etkinlik satırını kilitler: sırayla çalışır, bakiye kontrolü yarışmaz. */
  private lock(tx: Tx, eventId: string) {
    return tx.select({ id: events.id }).from(events).where(eq(events.id, eventId)).for("update");
  }
  private async audit(tx: Tx, actorId: string, eventId: string, action: string, targetId: string, meta: unknown) {
    await tx.insert(auditLog).values({ actorId, eventId, action, targetType: "payroll_ledger", targetId, meta });
  }

  async setTariff(eventId: string, input: SetTariffInput, actorId: string) {
    await this.db.transaction(async (tx) => {
      await tx.insert(payrollTariffs).values({ eventId, role: input.role, rateMinor: input.rateMinor, createdBy: actorId });
      await tx.insert(auditLog).values({ actorId, eventId, action: "payroll.tariff.set", targetType: "tariff", targetId: input.role, meta: { rateMinor: input.rateMinor } });
    });
  }

  /** Rol başına güncel (son eklenen) tarife. */
  async currentTariffs(eventId: string) {
    const rows = await this.db.select({ role: payrollTariffs.role, rateMinor: payrollTariffs.rateMinor, createdAt: payrollTariffs.createdAt }).from(payrollTariffs).where(eq(payrollTariffs.eventId, eventId)).orderBy(desc(payrollTariffs.createdAt), desc(payrollTariffs.id));
    const seen = new Map<string, { role: string; rateMinor: number; since: string }>();
    for (const r of rows) if (!seen.has(r.role)) seen.set(r.role, { role: r.role, rateMinor: r.rateMinor, since: r.createdAt.toISOString() });
    return [...seen.values()];
  }

  /** Süre onayı: o günkü tarifenin ANLIK KOPYASI deftere yazılır; sonraki tarife değişimi bu satırı etkilemez. */
  async confirmHours(eventId: string, trainingId: string, userId: string, minutes: number, actorId: string) {
    return this.db.transaction(async (tx) => {
      await this.lock(tx, eventId);
      const [t] = await tx.select({ ended: sql<boolean>`${trainings.endsAt} <= now()` }).from(trainings).where(and(eq(trainings.id, trainingId), eq(trainings.eventId, eventId)));
      if (!t) throw new NotFoundException("Eğitim bulunamadı.");
      if (!t.ended) throw new ConflictException({ code: "training_not_finished", message: "Eğitim bitmeden süre onaylanamaz." });
      const [staff] = await tx.select({ id: trainingStaff.id }).from(trainingStaff).where(and(eq(trainingStaff.trainingId, trainingId), eq(trainingStaff.userId, userId)));
      if (!staff) throw new ConflictException({ code: "not_assigned", message: "Kişi bu eğitime atanmamış." });
      const roles = await tx.select({ role: eventRoleAssignments.role }).from(eventRoleAssignments).where(and(eq(eventRoleAssignments.eventId, eventId), eq(eventRoleAssignments.userId, userId), isNull(eventRoleAssignments.revokedAt), inArray(eventRoleAssignments.role, ["trainer", "assistant_trainer"])));
      const role = roles.some((r) => r.role === "trainer") ? "trainer" : roles[0]?.role;
      if (!role) throw new ConflictException({ code: "not_assigned", message: "Kişinin bu etkinlikte eğitmen rolü yok." });
      const [tariff] = await tx.select({ rateMinor: payrollTariffs.rateMinor }).from(payrollTariffs).where(and(eq(payrollTariffs.eventId, eventId), eq(payrollTariffs.role, role))).orderBy(desc(payrollTariffs.createdAt), desc(payrollTariffs.id)).limit(1);
      if (!tariff) throw new ConflictException({ code: "tariff_missing", message: "Bu rol için tarife tanımlı değil." });
      const amountMinor = accrualAmount(minutes, tariff.rateMinor);
      const inserted = await tx.insert(payrollLedger).values({ eventId, userId, trainingId, kind: "accrual", role, minutes, rateMinor: tariff.rateMinor, amountMinor, createdBy: actorId }).onConflictDoNothing().returning({ id: payrollLedger.id });
      if (inserted.length === 0) throw new ConflictException({ code: "already_confirmed", message: "Bu süre zaten onaylanmış; değişiklik için düzeltme girin." });
      await this.audit(tx, actorId, eventId, "payroll.confirm", inserted[0]!.id, { trainingId, userId, minutes, rateMinor: tariff.rateMinor, amountMinor });
      return { id: inserted[0]!.id, amountMinor, rateMinor: tariff.rateMinor };
    });
  }

  /** Düzeltme = yeni fark satırı (eski satır değişmez). Oran, onay anındaki anlık kopyadan alınır. */
  async correct(eventId: string, trainingId: string, userId: string, input: CorrectionInput, actorId: string) {
    return this.db.transaction(async (tx) => {
      await this.lock(tx, eventId);
      const rows = await tx.select().from(payrollLedger).where(and(eq(payrollLedger.eventId, eventId), eq(payrollLedger.trainingId, trainingId), eq(payrollLedger.userId, userId)));
      const accrual = rows.find((r) => r.kind === "accrual");
      if (!accrual) throw new NotFoundException("Bu eğitim için onaylı hakediş yok.");
      const curMinutes = rows.reduce((s, r) => s + r.minutes, 0), curAmount = rows.reduce((s, r) => s + r.amountMinor, 0);
      const target = accrualAmount(input.minutes, accrual.rateMinor!);
      const dMinutes = input.minutes - curMinutes, dAmount = target - curAmount;
      if (dMinutes === 0 && dAmount === 0) throw new ConflictException({ code: "no_change", message: "Düzeltme mevcut değeri değiştirmiyor." });
      const [row] = await tx.insert(payrollLedger).values({ eventId, userId, trainingId, kind: "correction", role: accrual.role, minutes: dMinutes, rateMinor: accrual.rateMinor, amountMinor: dAmount, reason: input.reason, createdBy: actorId }).returning({ id: payrollLedger.id });
      await this.audit(tx, actorId, eventId, "payroll.correct", row!.id, { trainingId, userId, from: curMinutes, to: input.minutes, deltaAmountMinor: dAmount, reason: input.reason });
      return { id: row!.id, deltaMinutes: dMinutes, deltaAmountMinor: dAmount };
    });
  }

  /** Ödeme negatif satırdır; bakiyeyi aşan ödeme reddedilir. */
  async pay(eventId: string, input: PaymentInput, actorId: string) {
    return this.db.transaction(async (tx) => {
      await this.lock(tx, eventId);
      const [b] = await tx.select({ bal: sql<number>`coalesce(sum(${payrollLedger.amountMinor}), 0)::int` }).from(payrollLedger).where(and(eq(payrollLedger.eventId, eventId), eq(payrollLedger.userId, input.userId)));
      const balance = b?.bal ?? 0;
      if (input.amountMinor > balance) throw new ConflictException({ code: "exceeds_balance", message: "Ödeme, güncel bakiyeyi aşıyor.", balanceMinor: balance });
      const [row] = await tx.insert(payrollLedger).values({ eventId, userId: input.userId, kind: "payment", amountMinor: -input.amountMinor, reason: input.note ?? null, createdBy: actorId }).returning({ id: payrollLedger.id });
      await this.audit(tx, actorId, eventId, "payroll.pay", row!.id, { userId: input.userId, amountMinor: input.amountMinor });
      return { id: row!.id, balanceMinor: balance - input.amountMinor };
    });
  }

  /** Kişi başına tahakkuk / ödenen / bakiye. `onlyUserId` verilirse yalnız o kişi (kendi hakedişi). */
  async summary(eventId: string, onlyUserId?: string) {
    const r = await this.db.execute<{ user_id: string; name: string; accrued: number; paid: number; balance: number }>(sql`
      select l.user_id, u.name,
        coalesce(sum(l.amount_minor) filter (where l.kind <> 'payment'), 0)::int as accrued,
        coalesce(-sum(l.amount_minor) filter (where l.kind = 'payment'), 0)::int as paid,
        coalesce(sum(l.amount_minor), 0)::int as balance
      from payroll_ledger l join users u on u.id = l.user_id
      where l.event_id = ${eventId} ${onlyUserId ? sql`and l.user_id = ${onlyUserId}` : sql``}
      group by l.user_id, u.name order by u.name, l.user_id`);
    return r.rows.map((x) => ({ userId: x.user_id, name: x.name, accruedMinor: x.accrued, paidMinor: x.paid, balanceMinor: x.balance }));
  }

  async entries(eventId: string, userId: string) {
    const rows = await this.db.select({ l: payrollLedger, training: trainings.title }).from(payrollLedger).leftJoin(trainings, eq(trainings.id, payrollLedger.trainingId)).where(and(eq(payrollLedger.eventId, eventId), eq(payrollLedger.userId, userId))).orderBy(payrollLedger.createdAt, payrollLedger.id);
    return rows.map(({ l, training }) => ({ id: l.id, kind: l.kind, training, minutes: l.minutes, rateMinor: l.rateMinor, amountMinor: l.amountMinor, reason: l.reason, createdAt: l.createdAt.toISOString() }));
  }
}
