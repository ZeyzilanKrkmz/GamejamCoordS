import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createDb } from "./index";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL gerekli");
  const { db, pool } = createDb(url);
  await migrate(db, { migrationsFolder: "./drizzle" });
  await pool.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
