import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export * from "./schema";
export { schema };
export type Db = ReturnType<typeof createDb>["db"];

export function createDb(connectionString: string, max = 10) {
  const pool = new Pool({ connectionString, max });
  return { pool, db: drizzle(pool, { schema }) };
}
