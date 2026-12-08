import "server-only";
import { desc, eq } from "drizzle-orm";
import { db, type Db, type Tx } from "@/db";
import { activity, type ActivityType } from "@/db/schema";

export async function logActivity(
  executor: Db | Tx,
  entry: {
    leagueId: string;
    actorName: string | null;
    type: ActivityType;
    data?: Record<string, unknown>;
  },
): Promise<void> {
  await executor.insert(activity).values({
    leagueId: entry.leagueId,
    actorName: entry.actorName,
    type: entry.type,
    data: entry.data ?? {},
  });
}

export type ActivityEntry = typeof activity.$inferSelect;

export async function listActivity(
  leagueId: string,
  limit: number,
  offset = 0,
): Promise<ActivityEntry[]> {
  return db
    .select()
    .from(activity)
    .where(eq(activity.leagueId, leagueId))
    .orderBy(desc(activity.createdAt), desc(activity.id))
    .limit(limit)
    .offset(offset);
}
