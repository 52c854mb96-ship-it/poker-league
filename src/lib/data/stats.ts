import "server-only";
import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { game, gameResult, league, leaguePlayer, type LeagueFormat } from "@/db/schema";

export type PlayerNight = {
  gameId: string;
  playedOn: string;
  net: number;
  points: number;
  position: number | null;
  fieldSize: number;
};

export type PlayerStats = {
  nights: PlayerNight[];
  games: number;
  net: number;
  points: number;
  /** Cash: profitable nights. Tournament: first places. */
  wins: number;
  winRate: number;
  podiums: number;
  best: PlayerNight | null;
  worst: PlayerNight | null;
  averageNet: number;
  averagePosition: number | null;
  /** Positive: consecutive wins. Negative: consecutive nights without one. */
  streak: number;
};

export async function getPlayerStats(params: {
  leagueId: string;
  playerId: string;
  format: LeagueFormat;
  seasonId?: string | null;
}): Promise<PlayerStats> {
  const nights = await db
    .select({
      gameId: game.id,
      playedOn: game.playedOn,
      net: gameResult.net,
      points: gameResult.points,
      position: gameResult.position,
      fieldSize: sql<number>`(
        select count(*)::int from ${gameResult} r where r.game_id = "game"."id"
      )`,
    })
    .from(gameResult)
    .innerJoin(game, eq(gameResult.gameId, game.id))
    .where(
      and(
        eq(game.leagueId, params.leagueId),
        eq(game.status, "final"),
        eq(gameResult.playerId, params.playerId),
        params.seasonId ? eq(game.seasonId, params.seasonId) : undefined,
      ),
    )
    .orderBy(asc(game.playedOn), asc(game.createdAt));

  return summarise(nights, params.format);
}

export function summarise(nights: PlayerNight[], format: LeagueFormat): PlayerStats {
  const isWin = (night: PlayerNight) =>
    format === "tournament" ? night.position === 1 : night.net > 0;
  const score = (night: PlayerNight) =>
    format === "tournament" ? night.points : night.net;

  const games = nights.length;
  const net = nights.reduce((sum, n) => sum + n.net, 0);
  const points = nights.reduce((sum, n) => sum + n.points, 0);
  const wins = nights.filter(isWin).length;
  const positions = nights.flatMap((n) => (n.position === null ? [] : [n.position]));

  let best: PlayerNight | null = null;
  let worst: PlayerNight | null = null;
  for (const night of nights) {
    if (!best || score(night) > score(best)) best = night;
    if (!worst || score(night) < score(worst)) worst = night;
  }

  let streak = 0;
  for (let i = nights.length - 1; i >= 0; i--) {
    const won = isWin(nights[i]);
    if (streak === 0) streak = won ? 1 : -1;
    else if (won === streak > 0) streak += won ? 1 : -1;
    else break;
  }

  return {
    nights,
    games,
    net,
    points,
    wins,
    winRate: games ? wins / games : 0,
    podiums: positions.filter((p) => p <= 3).length,
    best,
    worst,
    averageNet: games ? Math.round(net / games) : 0,
    averagePosition: positions.length
      ? positions.reduce((sum, p) => sum + p, 0) / positions.length
      : null,
    streak,
  };
}

export type MembershipSummary = {
  leagueId: string;
  leagueName: string;
  leagueImage: string | null;
  format: LeagueFormat;
  currency: string;
  playerId: string;
  status: "active" | "left" | "removed";
  games: number;
  net: number;
  points: number;
};

/** Every league the user has played in, with their all-time totals. */
export async function listMembershipSummaries(userId: string): Promise<MembershipSummary[]> {
  return db
    .select({
      leagueId: league.id,
      leagueName: league.name,
      leagueImage: league.image,
      format: league.format,
      currency: league.currency,
      playerId: leaguePlayer.id,
      status: leaguePlayer.status,
      games: sql<number>`count(${game.id})::int`,
      net: sql<number>`coalesce(sum(${gameResult.net}) filter (where ${game.id} is not null), 0)::int`,
      points: sql<number>`coalesce(sum(${gameResult.points}) filter (where ${game.id} is not null), 0)::int`,
    })
    .from(leaguePlayer)
    .innerJoin(league, eq(leaguePlayer.leagueId, league.id))
    .leftJoin(gameResult, eq(gameResult.playerId, leaguePlayer.id))
    .leftJoin(game, and(eq(gameResult.gameId, game.id), eq(game.status, "final")))
    .where(eq(leaguePlayer.userId, userId))
    .groupBy(league.id, leaguePlayer.id)
    .orderBy(asc(sql`lower(${league.name})`));
}
