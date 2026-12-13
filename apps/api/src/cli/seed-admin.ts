import { eq, sql } from "drizzle-orm";
import { createDb, users } from "@baun/db";
import { createUserWithPassword } from "@baun/auth";
import { authFromEnv } from "../common/auth.module";

/** İlk sistem yöneticisi. Idempotent: e-posta varsa dokunmaz. Kullanım: SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD env. */
async function main() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) throw new Error("SEED_ADMIN_EMAIL ve SEED_ADMIN_PASSWORD gerekli");
  if (password.length < 10) throw new Error("Parola en az 10 karakter olmalı");
  const { db, pool } = createDb(process.env.DATABASE_URL ?? "", 1);
  const [exists] = await db.select({ id: users.id }).from(users).where(eq(sql`lower(${users.email})`, email));
  if (exists) console.log("Yönetici zaten var; değişiklik yapılmadı.");
  else { await createUserWithPassword(authFromEnv(db), { email, name: "Sistem Yöneticisi", password, isSystemAdmin: true, emailVerified: true }); console.log("Sistem yöneticisi oluşturuldu."); }
  await pool.end();
}
main().catch((e) => { console.error(e.message); process.exit(1); });
