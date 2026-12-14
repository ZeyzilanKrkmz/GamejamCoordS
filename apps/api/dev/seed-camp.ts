/** YALNIZ yerel geliştirme: yoklama ve hakediş ekranları denenebilsin diye "kamp" aşamasında örnek etkinlik. */
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { createUserWithPassword } from "@baun/auth";
import { eventRoleAssignments, events, payrollLedger, payrollTariffs, trainingStaff, trainings, users, type Db } from "@baun/db";
import { accrualAmount } from "@baun/contracts";
import { authFromEnv } from "../src/common/auth.module";

const SLUG = "baun-egitim-2027";
const HOUR = 3_600_000;
const RATE_MINOR = 15_000;

/** `demoUserId` hem eğitmen hem katılımcıdır; rol değiştiriciden iki görünüm de denenir. Tekrar çalışınca eklemez. */
export async function seedCamp(db: Db, demoUserId: string) {
  await db.insert(events).values({ slug: SLUG, title: "BAÜN Kamp Haftası", year: 2027, phase: "camp" }).onConflictDoNothing({ target: events.slug });
  const [event] = await db.select({ id: events.id }).from(events).where(eq(events.slug, SLUG));
  const eventId = event!.id;
  const [seeded] = await db.select({ id: trainings.id }).from(trainings).where(eq(trainings.eventId, eventId)).limit(1);
  if (seeded) return;

  const assign = (userId: string, role: "participant" | "trainer") =>
    db.insert(eventRoleAssignments).values({ eventId, userId, role, assignedBy: demoUserId }).onConflictDoNothing();
  await assign(demoUserId, "trainer");
  await assign(demoUserId, "participant");

  const auth = authFromEnv(db);
  for (const [i, name] of ["Katılımcı Bir", "Katılımcı İki"].entries()) {
    const email = `katilimci${i + 1}@baun.test`;
    const [found] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
    // Parola rastgele: bu hesaplarla giriş yapılmaz.
    const userId = found?.id ?? (await createUserWithPassword(auth, { email, name, password: randomBytes(18).toString("base64url"), emailVerified: true })).id;
    await assign(userId, "participant");
  }

  const training = async (title: string, startsInHours: number) => {
    const startsAt = new Date(Date.now() + startsInHours * HOUR);
    const [t] = await db.insert(trainings).values({ eventId, title, location: "Lab 2", startsAt, endsAt: new Date(startsAt.getTime() + 2 * HOUR), createdBy: demoUserId }).returning({ id: trainings.id });
    await db.insert(trainingStaff).values({ trainingId: t!.id, userId: demoUserId });
    return t!.id;
  };
  const finished = await training("Unity'ye Giriş", -48);
  await training("Oyun Tasarımı Temelleri", 1);

  await db.insert(payrollTariffs).values({ eventId, role: "trainer", rateMinor: RATE_MINOR, createdBy: demoUserId });
  await db.insert(payrollLedger).values({ eventId, userId: demoUserId, trainingId: finished, kind: "accrual", role: "trainer", minutes: 120, rateMinor: RATE_MINOR, amountMinor: accrualAmount(120, RATE_MINOR), createdBy: demoUserId });
  await db.insert(payrollLedger).values({ eventId, userId: demoUserId, kind: "payment", amountMinor: -10_000, reason: "Havale (örnek)", createdBy: demoUserId });
}
