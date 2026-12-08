import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { and, asc, desc, eq, isNull, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { game, league, leaguePlayer, season, user as userTable } from "@/db/schema";
import { leagueCountry } from "@/lib/countries";
import { seasonPhase, todayIn } from "@/lib/dates";
import { requireUser, type CurrentUser } from "@/lib/session";
import { logActivity } from "./activity";
import { getLeaderboard } from "./leaderboard";

export type League = typeof league.$inferSelect;
export type Player = typeof leaguePlayer.$inferSelect;
export type PlayerWithImage = Player & { image: string | null };
export type Season = typeof season.$inferSelect;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID.test(value);
}

export type LeagueContext = {
  user: CurrentUser;
  league: League;
  me: Player;
  isAdmin: boolean;
  /** ISO code of the country the league plays in, when known. */
  country: string | null;
  /** Today's calendar date in the league's time zone. */
  today: string;
  seasons: Season[];
  /** The running season, else the next one, else the most recent. */
  currentSeason: Season | null;
};

/** The running season; otherwise the next upcoming; otherwise the latest ended. */
export function pickCurrentSeason(seasons: Season[], today: string): Season | null {
  const byStart = [...seasons].sort((a, b) => a.startsOn.localeCompare(b.startsOn));
  return (
    byStart.find((s) => seasonPhase(s, today) === "active") ??
    byStart.find((s) => seasonPhase(s, today) === "upcoming") ??
    byStart.at(-1) ??
    null
  );
}

export function seasonForDate(seasons: Season[], date: string): Season | null {
  return seasons.find((s) => s.startsOn <= date && date <= s.endsOn) ?? null;
}

/**
 * Records final standings for seasons whose end date has passed. Seasons end
 * by date alone, so this just stamps them and writes the feed entry the first
 * time anyone looks at the league afterwards.
 */
async function closeEndedSeasons(current: League, today: string): Promise<void> {
  const ended = await db
    .select()
    .from(season)
    .where(
      and(
        eq(season.leagueId, current.id),
        isNull(season.closedAt),
        lt(season.endsOn, today),
      ),
    );

  for (const endedSeason of ended) {
    await db.transaction(async (tx) => {
      const [claimed] = await tx
        .update(season)
        .set({ closedAt: new Date() })
        .where(and(eq(season.id, endedSeason.id), isNull(season.closedAt)))
        .returning({ id: season.id });
      if (!claimed) return; // Another request got there first.

      const standings = await getLeaderboard(
        { leagueId: current.id, format: current.format, seasonId: endedSeason.id },
        tx,
      );
      await logActivity(tx, {
        leagueId: current.id,
        actorName: null,
        type: "season_ended",
        data: {
          seasonId: endedSeason.id,
          seasonName: endedSeason.name,
          podium: standings.slice(0, 3).map((row) => ({
            name: row.name,
            rank: row.rank,
            value: current.format === "tournament" ? row.points : row.net,
          })),
        },
      });
    });
  }
}

/**
 * Loads the league for the signed-in user and checks they are an active
 * member. Every league page and action starts here.
 */
export const getLeagueContext = cache(async (leagueId: string): Promise<LeagueContext> => {
  const user = await requireUser(`/leagues/${leagueId}`);
  if (!isUuid(leagueId)) redirect("/leagues?missing=1");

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
  // Not a member (or the league is gone): send them somewhere useful rather
  // than to a dead end.
  if (!row) redirect("/leagues?missing=1");

  const today = todayIn(row.league.timezone);
  await closeEndedSeasons(row.league, today);

  const seasons = await db
    .select()
    .from(season)
    .where(eq(season.leagueId, leagueId))
    .orderBy(desc(season.startsOn));

  return {
    user,
    league: row.league,
    me: row.me,
    isAdmin: row.me.role === "admin",
    country: leagueCountry(row.league),
    today,
    seasons,
    currentSeason: pickCurrentSeason(seasons, today),
  };
});

export async function listPlayers(leagueId: string): Promise<PlayerWithImage[]> {
  const rows = await db
    .select({ player: leaguePlayer, image: userTable.image })
    .from(leaguePlayer)
    .leftJoin(userTable, eq(leaguePlayer.userId, userTable.id))
    .where(eq(leaguePlayer.leagueId, leagueId))
    .orderBy(asc(sql`lower(${leaguePlayer.displayName})`));
  return rows.map((row) => ({ ...row.player, image: row.image }));
}

export type MyLeague = {
  id: string;
  name: string;
  tagline: string | null;
  image: string | null;
  format: League["format"];
  role: Player["role"];
  members: number;
  games: number;
  lastPlayedOn: string | null;
};

export async function listMyLeagues(userId: string): Promise<MyLeague[]> {
  return db
    .select({
      id: league.id,
      name: league.name,
      tagline: league.tagline,
      image: league.image,
      format: league.format,
      role: leaguePlayer.role,
      members: sql<number>`(
        select count(*)::int from ${leaguePlayer} lp
        where lp.league_id = "league"."id" and lp.status = 'active' and lp.user_id is not null
      )`,
      games: sql<number>`(
        select count(*)::int from ${game} g
        where g.league_id = "league"."id" and g.status = 'final'
      )`,
      lastPlayedOn: sql<string | null>`(
        select max(g.played_on)::text from ${game} g where g.league_id = "league"."id"
      )`,
    })
    .from(leaguePlayer)
    .innerJoin(league, eq(leaguePlayer.leagueId, league.id))
    .where(and(eq(leaguePlayer.userId, userId), eq(leaguePlayer.status, "active")))
    .orderBy(asc(sql`lower(${league.name})`));
}

export async function getLeagueByInviteCode(code: string) {
  if (!/^[A-Z0-9]{8}$/.test(code)) return null;
  const [found] = await db
    .select({
      id: league.id,
      name: league.name,
      tagline: league.tagline,
      image: league.image,
      format: league.format,
      country: league.country,
      timezone: league.timezone,
      members: sql<number>`(
        select count(*)::int from ${leaguePlayer} lp
        where lp.league_id = "league"."id" and lp.status = 'active' and lp.user_id is not null
      )`,
    })
    .from(league)
    .where(eq(league.inviteCode, code));
  return found ?? null;
}
