import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/db";

/** Used by Railway to decide whether a deployment is healthy. */
export async function GET() {
  await connection();
  try {
    await db.execute(sql`select 1`);
    return Response.json({ status: "ok" });
  } catch {
    return Response.json({ status: "database unavailable" }, { status: 503 });
  }
}
