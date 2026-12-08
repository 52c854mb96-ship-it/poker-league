import "server-only";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { db, type Db, type Tx } from "@/db";
import { game, gameResult, leaguePlayer, user, type LeagueFormat } from "@/db/schema";
import { seasonPhase } from "@/lib/dates";
import { assignRanks } from "@/lib/scoring";

export type LeaderboardRow = {
  rank: number;
  playerId: string;
  name: string;
  image: string | null;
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
  params: {
    leagueId: string;
    format: LeagueFormat;
    seasonId?: string | null;
    /** Leave one session out, to see the table as it stood before it. */
    excludeGameId?: string | null;
  },
  executor: Db | Tx = db,
): Promise<LeaderboardRow[]> {
  const rows = await executor
    .select({
      playerId: leaguePlayer.id,
      name: leaguePlayer.displayName,
      image: user.image,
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
    .leftJoin(user, eq(leaguePlayer.userId, user.id))
    .where(
      and(
        eq(game.leagueId, params.leagueId),
        eq(game.status, "final"),
        params.seasonId ? eq(game.seasonId, params.seasonId) : undefined,
        params.excludeGameId ? ne(game.id, params.excludeGameId) : undefined,
      ),
    )
    .groupBy(leaguePlayer.id, leaguePlayer.displayName, leaguePlayer.role, user.image);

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

/**
 * How many places each player moved because of the most recent session.
 * Positive means up. Players who were not on the table before are "new".
 * Returns null when there is no earlier table to compare with.
 */
export async function getRankMovement(
  params: { leagueId: string; format: LeagueFormat; seasonId?: string | null },
  current: LeaderboardRow[],
): Promise<Map<string, number | "new"> | null> {
  const latest = await db
    .select({ id: game.id })
    .from(game)
    .where(
      and(
        eq(game.leagueId, params.leagueId),
        eq(game.status, "final"),
        params.seasonId ? eq(game.seasonId, params.seasonId) : undefined,
      ),
    )
    .orderBy(desc(game.playedOn), desc(game.createdAt))
    .limit(2);
  if (latest.length < 2) return null;

  const before = await getLeaderboard({ ...params, excludeGameId: latest[0].id });
  const previousRank = new Map(before.map((row) => [row.playerId, row.rank]));
  return new Map(
    current.map((row) => {
      const previous = previousRank.get(row.playerId);
      return [row.playerId, previous === undefined ? "new" : previous - row.rank];
    }),
  );
}

/** The winner of the most recently finished season, if there is one. */
export async function getReigningChampion(params: {
  leagueId: string;
  format: LeagueFormat;
  seasons: { id: string; name: string; startsOn: string; endsOn: string }[];
  today: string;
}): Promise<{ playerId: string; seasonName: string } | null> {
  const finished = params.seasons
    .filter((s) => seasonPhase(s, params.today) === "ended")
    .sort((a, b) => b.endsOn.localeCompare(a.endsOn))[0];
  if (!finished) return null;
  const [top] = await getLeaderboard({
    leagueId: params.leagueId,
    format: params.format,
    seasonId: finished.id,
  });
  return top ? { playerId: top.playerId, seasonName: finished.name } : null;
}
