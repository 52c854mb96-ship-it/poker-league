import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

/** Gives every run an empty, fully migrated test database. */
export default async function globalSetup() {
  const url =
    process.env.TEST_DATABASE_URL ?? "postgres://poker:poker@localhost:5432/poker_test";
  if (!/test/.test(new URL(url).pathname)) {
    throw new Error("Refusing to wipe a database whose name does not contain 'test'.");
  }
  const pool = new pg.Pool({ connectionString: url, max: 1 });
  try {
    await pool.query("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;");
    await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  } finally {
    await pool.end();
  }
}
