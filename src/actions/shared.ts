import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { league, leaguePlayer, season } from "@/db/schema";
import { todayIn } from "@/lib/dates";
import { isUuid, type League, type Player, type Season } from "@/lib/data/leagues";
import { getOptionalUser, type CurrentUser } from "@/lib/session";

export type ActionResult<T = unknown> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

export const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

export const NOT_SIGNED_IN = "Your session has expired. Please sign in again.";
export const NOT_A_MEMBER = "You are not a member of this league.";
export const ADMIN_ONLY = "Only a league admin can do that.";

export type ActionContext = {
  user: CurrentUser;
  league: League;
  me: Player;
  isAdmin: boolean;
  today: string;
  seasons: Season[];
};

/**
 * Re-checks the session and membership inside every action. Pages hide
 * buttons people may not use, but only this check actually protects data.
 */
export async function getActionContext(leagueId: string): Promise<ActionContext | string> {
  const user = await getOptionalUser();
  if (!user) return NOT_SIGNED_IN;
  if (typeof leagueId !== "string" || !isUuid(leagueId)) return NOT_A_MEMBER;

  const [row] = await db
    .select({ league, me: leaguePlayer })
    .from(leaguePlayer)
    .innerJoin(league, eq(leaguePlayer.leagueId, league.id))
    .where(
      and(
        eq(leaguePlayer.leagueId, leagueId),
        eq(leaguePlayer.userId, user.id),
        eq(leaguePlayer.status, "active"),
      ),
    );
  if (!row) return NOT_A_MEMBER;

  const seasons = await db.select().from(season).where(eq(season.leagueId, leagueId));

  return {
    user,
    league: row.league,
    me: row.me,
    isAdmin: row.me.role === "admin",
    today: todayIn(row.league.timezone),
    seasons,
  };
}

/** First validation message from a failed zod parse. */
export function firstIssue(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Please check the form and try again.";
}
