import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type Database = NodePgDatabase<typeof schema>;

// Kept on globalThis so hot reloads in development reuse one pool.
const globalForDb = globalThis as unknown as { database?: Database };

function connect(): Database {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }
  return drizzle(new Pool({ connectionString, max: 10 }), { schema });
}

/**
 * The database handle. It connects on first use rather than on import, so
 * building the app does not need a database.
 */
export const db: Database = new Proxy({} as Database, {
  get(_target, property) {
    const database = (globalForDb.database ??= connect());
    const value = Reflect.get(database, property);
    return typeof value === "function" ? value.bind(database) : value;
  },
});

export type Db = Database;
export type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
