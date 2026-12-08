import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db, type Db, type Tx } from "@/db";
import { game, gameResult, leaguePlayer, type LeagueFormat } from "@/db/schema";
import { assignRanks } from "@/lib/scoring";

export type LeaderboardRow = {
  rank: number;
  playerId: string;
  name: string;
  isGuest: boolean;
  games: number;
  net: number;
  points: number;
  wins: number;
  podiums: number;
  bestNet: number;
};

/**
 * Standings for one season, or for the whole league when no season is given.
 * Only finalised scoresheets count.
 */
export async function getLeaderboard(
  params: { leagueId: string; format: LeagueFormat; seasonId?: string | null },
  executor: Db | Tx = db,
): Promise<LeaderboardRow[]> {
  const rows = await executor
    .select({
      playerId: leaguePlayer.id,
      name: leaguePlayer.displayName,
      role: leaguePlayer.role,
      games: sql<number>`count(*)::int`,
      net: sql<number>`coalesce(sum(${gameResult.net}), 0)::int`,
      points: sql<number>`coalesce(sum(${gameResult.points}), 0)::int`,
      wins: sql<number>`(count(*) filter (where ${
        params.format === "tournament"
          ? sql`${gameResult.position} = 1`
          : sql`${gameResult.net} > 0`
      }))::int`,
      podiums: sql<number>`(count(*) filter (where ${gameResult.position} <= 3))::int`,
      bestNet: sql<number>`coalesce(max(${gameResult.net}), 0)::int`,
    })
    .from(gameResult)
    .innerJoin(game, eq(gameResult.gameId, game.id))
    .innerJoin(leaguePlayer, eq(gameResult.playerId, leaguePlayer.id))
    .where(
      and(
        eq(game.leagueId, params.leagueId),
        eq(game.status, "final"),
        params.seasonId ? eq(game.seasonId, params.seasonId) : undefined,
      ),
    )
    .groupBy(leaguePlayer.id, leaguePlayer.displayName, leaguePlayer.role);

  const score = (row: (typeof rows)[number]) =>
    params.format === "tournament" ? row.points : row.net;

  // Ties on the main score are broken by wins, then by fewer games played.
  const sorted = [...rows].sort(
    (a, b) =>
      score(b) - score(a) ||
      b.wins - a.wins ||
      a.games - b.games ||
      a.name.localeCompare(b.name),
  );

  return assignRanks(sorted, score).map(({ role, ...row }) => ({
    ...row,
    isGuest: role === "guest",
  }));
}
