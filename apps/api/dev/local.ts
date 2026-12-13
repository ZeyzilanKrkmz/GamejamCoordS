/**
 * YALNIZ yerel geliştirme: Docker/PostgreSQL gerektirmeden API'yi ayağa kaldırır.
 * PGlite (gömülü PostgreSQL) + gerçek migrasyonlar + demo hesap ve etkinlikler. Depolama bellektedir,
 * worker ve ClamAV çalışmaz. Yalnız 127.0.0.1 dinlenir.
 */
import "reflect-metadata";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { createUserWithPassword } from "@baun/auth";
import { createDb, eventRoleAssignments, events, users, type Db } from "@baun/db";
import type { EventPhase, EventRole } from "@baun/contracts";
import { createApp } from "../src/app";
import { authFromEnv } from "../src/common/auth.module";

const ROOT = join(__dirname, "../../..");
const DATA = join(ROOT, ".local-data");
const DB_PORT = 5455;
const API_PORT = Number(process.env.API_PORT ?? 4000);
const EMAIL = "demo@baun.test";

const EVENTS: { slug: string; title: string; year: number; phase: EventPhase; roles: EventRole[] }[] = [
  { slug: "baun-jam-2026", title: "BAÜN Game Jam", year: 2026, phase: "jam", roles: ["participant", "organizer", "jury", "trainer"] },
  { slug: "baun-kamp-2027", title: "BAÜN Eğitim Kampı", year: 2027, phase: "application", roles: ["applicant"] },
  { slug: "baun-jam-2025", title: "BAÜN Game Jam", year: 2025, phase: "archive", roles: ["participant"] },
];

/** Parola koda yazılmaz: ilk çalıştırmada üretilir ve git dışındaki dosyada tutulur. */
function demoPassword(): string {
  const file = join(DATA, "dev-login.txt");
  if (!existsSync(file)) writeFileSync(file, `email: ${EMAIL}\npassword: ${randomBytes(12).toString("base64url")}\n`);
  const match = /^password: (\S+)$/m.exec(readFileSync(file, "utf8"));
  if (!match?.[1]) throw new Error(`Parola okunamadı: ${file}`);
  return match[1];
}

async function seed(db: Db) {
  const auth = authFromEnv(db);
  const password = demoPassword();
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, EMAIL));
  const userId = existing?.id ?? (await createUserWithPassword(auth, { email: EMAIL, name: "Demo Kullanıcı", password, emailVerified: true })).id;
  if (existing) {
    const ctx = await auth.$context;
    await ctx.internalAdapter.updatePassword(userId, await ctx.password.hash(password));
  }
  for (const { roles, ...event } of EVENTS) {
    await db.insert(events).values(event).onConflictDoNothing({ target: events.slug });
    const [row] = await db.select({ id: events.id }).from(events).where(eq(events.slug, event.slug));
    for (const role of roles) {
      await db.insert(eventRoleAssignments).values({ eventId: row!.id, userId, role, assignedBy: userId }).onConflictDoNothing();
    }
  }
}

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Bu betik yalnız yerel geliştirme içindir.");
  mkdirSync(DATA, { recursive: true });
  const pg = new PGlite(join(DATA, "pgdata"));
  await migrate(drizzle(pg), { migrationsFolder: join(ROOT, "packages/db/drizzle") });
  const socket = new PGLiteSocketServer({ db: pg, port: DB_PORT, host: "127.0.0.1" });
  await socket.start();

  Object.assign(process.env, {
    DATABASE_URL: `postgres://postgres:postgres@127.0.0.1:${DB_PORT}/postgres`,
    DATABASE_POOL_MAX: "1",
    STORAGE_DRIVER: "memory",
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? "http://localhost:3100",
  });
  const { db, pool } = createDb(process.env.DATABASE_URL!, 1);
  await seed(db);
  await pool.end();

  const app = await createApp();
  await app.listen(API_PORT, "127.0.0.1");
  console.log(`API hazır: http://127.0.0.1:${API_PORT}/api/v1 (giriş bilgisi: .local-data/dev-login.txt)`);

  const stop = async () => { await app.close(); await socket.stop(); await pg.close(); process.exit(0); };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}

main().catch((error: unknown) => { console.error(error); process.exit(1); });
