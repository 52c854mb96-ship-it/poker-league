import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { game, gameResult, leaguePlayer, user } from "@/db/schema";

export type Game = typeof game.$inferSelect;
export type GameResult = typeof gameResult.$inferSelect;

export type GameLine = GameResult & {
  name: string;
  image: string | null;
  isGuest: boolean;
  userId: string | null;
};

export type GameWithLines = Game & {
  createdByName: string | null;
  lines: GameLine[];
};

export async function getGame(leagueId: string, gameId: string): Promise<GameWithLines | null> {
  const [found] = await db
    .select({ game, createdByName: leaguePlayer.displayName })
    .from(game)
    .leftJoin(leaguePlayer, eq(game.createdByPlayerId, leaguePlayer.id))
    .where(and(eq(game.id, gameId), eq(game.leagueId, leagueId)));
  if (!found) return null;

  const lines = await db
    .select({
      result: gameResult,
      name: leaguePlayer.displayName,
      role: leaguePlayer.role,
      userId: leaguePlayer.userId,
      image: user.image,
    })
    .from(gameResult)
    .innerJoin(leaguePlayer, eq(gameResult.playerId, leaguePlayer.id))
    .leftJoin(user, eq(leaguePlayer.userId, user.id))
    .where(eq(gameResult.gameId, gameId))
    .orderBy(
      sql`${gameResult.position} asc nulls last`,
      desc(gameResult.net),
      asc(sql`lower(${leaguePlayer.displayName})`),
    );

  return {
    ...found.game,
    createdByName: found.createdByName,
    lines: lines.map((line) => ({
      ...line.result,
      name: line.name,
      image: line.image,
      isGuest: line.role === "guest",
      userId: line.userId,
    })),
  };
}

export type GameSummary = {
  id: string;
  playedOn: string;
  note: string | null;
  status: Game["status"];
  seasonId: string;
  players: number;
  /** Money that changed hands: the sum of all winning nets. */
  volume: number;
  topName: string | null;
  topNet: number | null;
  topPoints: number | null;
};

export async function listGames(params: {
  leagueId: string;
  seasonId?: string | null;
  limit?: number;
}): Promise<GameSummary[]> {
  const rows = await db
    .select({
      id: game.id,
      playedOn: game.playedOn,
      note: game.note,
      status: game.status,
      seasonId: game.seasonId,
      players: sql<number>`(
        select count(*)::int from ${gameResult} r where r.game_id = "game"."id"
      )`,
      volume: sql<number>`(
        select coalesce(sum(r.net) filter (where r.net > 0), 0)::int
        from ${gameResult} r where r.game_id = "game"."id"
      )`,
      top: sql<{ name: string; net: number; points: number } | null>`(
        select json_build_object('name', p.display_name, 'net', r.net, 'points', r.points)
        from ${gameResult} r
        join ${leaguePlayer} p on p.id = r.player_id
        where r.game_id = "game"."id"
        order by r.position asc nulls last, r.net desc
        limit 1
      )`,
    })
    .from(game)
    .where(
      and(
        eq(game.leagueId, params.leagueId),
        params.seasonId ? eq(game.seasonId, params.seasonId) : undefined,
      ),
    )
    .orderBy(desc(game.playedOn), desc(game.createdAt))
    .limit(params.limit ?? 200);

  return rows.map(({ top, ...row }) => ({
    ...row,
    topName: top?.name ?? null,
    topNet: top?.net ?? null,
    topPoints: top?.points ?? null,
  }));
}

export async function findGamesOnDate(leagueId: string, playedOn: string) {
  return db
    .select({ id: game.id })
    .from(game)
    .where(and(eq(game.leagueId, leagueId), eq(game.playedOn, playedOn)));
}
