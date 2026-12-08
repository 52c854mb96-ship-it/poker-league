"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, type Tx } from "@/db";
import { game, gameResult, leaguePlayer, type GameStatus, type LeagueFormat } from "@/db/schema";
import { logActivity } from "@/lib/data/activity";
import { findGamesOnDate, type Game } from "@/lib/data/games";
import { isUuid, seasonForDate, type Player } from "@/lib/data/leagues";
import { formatDate, isIsoDate } from "@/lib/dates";
import {
  cashNet,
  positionsAreComplete,
  tournamentCost,
  tournamentPoints,
} from "@/lib/scoring";
import {
  fail,
  firstIssue,
  getActionContext,
  type ActionContext,
  type ActionResult,
} from "./shared";

const MAX_AMOUNT = 2_000_000_000;
const amount = z.number().int().min(0).max(MAX_AMOUNT);

const lineSchema = z.object({
  playerId: z.string().optional(),
  guestName: z.string().trim().max(40, "Keep guest names under 40 characters.").optional(),
  buyIn: amount,
  cashOut: amount,
  rebuys: z.number().int().min(0).max(50),
  position: z.number().int().min(1).max(100).nullable(),
});

const gameSchema = z.object({
  leagueId: z.string(),
  gameId: z.string().optional(),
  playedOn: z.string().refine(isIsoDate, "Enter a valid date."),
  note: z.string().trim().max(120, "Keep the note under 120 characters."),
  status: z.enum(["open", "final"]),
  /** Tournament buy-in; null when the league is not tracking money. */
  buyIn: amount.nullable(),
  lines: z.array(lineSchema).max(60, "A scoresheet holds at most 60 players."),
  allowDuplicateDate: z.boolean().optional(),
});

export type GameInput = z.input<typeof gameSchema>;
export type SaveGameResult =
  | { ok: true; gameId: string }
  | { ok: false; error: string; duplicateGameId?: string };

type LineValues = {
  buyIn: number;
  cashOut: number;
  rebuys: number;
  position: number | null;
  net: number;
  points: number;
};

/** Turns what was typed into the stored line, applying the league's rules. */
function computeLine(
  format: LeagueFormat,
  status: GameStatus,
  gameBuyIn: number | null,
  fieldSize: number,
  line: { buyIn: number; cashOut: number; rebuys: number; position: number | null },
): LineValues {
  if (format === "cash") {
    return {
      buyIn: line.buyIn,
      cashOut: line.cashOut,
      rebuys: 0,
      position: null,
      net: cashNet(line.buyIn, line.cashOut),
      points: 0,
    };
  }
  const tracksMoney = gameBuyIn !== null && gameBuyIn > 0;
  const cost = tracksMoney ? tournamentCost(gameBuyIn, line.rebuys) : 0;
  const prize = tracksMoney ? line.cashOut : 0;
  return {
    buyIn: cost,
    cashOut: prize,
    rebuys: tracksMoney ? line.rebuys : 0,
    position: line.position,
    net: prize - cost,
    points:
      status === "final" && line.position !== null
        ? tournamentPoints(line.position, fieldSize)
        : 0,
  };
}

/** Why this member may not change this scoresheet, or null when they may. */
function editBlocker(ctx: ActionContext, existing: Game): string | null {
  if (!ctx.isAdmin && existing.createdByPlayerId !== ctx.me.id) {
    return "Only the person who started this session or a league admin can change it.";
  }
  return seasonBlocker(ctx, existing.playedOn);
}

function seasonBlocker(ctx: ActionContext, playedOn: string): string | null {
  const season = seasonForDate(ctx.seasons, playedOn);
  if (!season) {
    return `No season covers ${formatDate(playedOn)}. An admin can add or extend a season under Seasons.`;
  }
  if (season.endsOn < ctx.today && !ctx.isAdmin) {
    return `${season.name} has finished. Only an admin can change its results.`;
  }
  return null;
}

async function loadGame(leagueId: string, gameId: string): Promise<Game | null> {
  if (!isUuid(gameId)) return null;
  const [found] = await db
    .select()
    .from(game)
    .where(and(eq(game.id, gameId), eq(game.leagueId, leagueId)));
  return found ?? null;
}

function revalidateLeague(leagueId: string) {
  revalidatePath(`/leagues/${leagueId}`, "layout");
  revalidatePath("/leagues");
}

async function resolveGuest(
  tx: Tx,
  leagueId: string,
  players: Player[],
  rawName: string,
): Promise<Player | string> {
  const name = rawName.trim();
  if (!name) return "Give each guest a name.";
  const match = players.find((p) => p.displayName.toLowerCase() === name.toLowerCase());
  if (match?.role === "guest") return match;
  if (match) return `${match.displayName} is already in the league. Pick them from the player list.`;

  const [created] = await tx
    .insert(leaguePlayer)
    .values({ leagueId, displayName: name, role: "guest" })
    .returning();
  players.push(created);
  return created;
}

/** Creates or replaces a whole scoresheet. */
export async function saveGame(input: GameInput): Promise<SaveGameResult> {
  const parsed = gameSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const data = parsed.data;

  const ctx = await getActionContext(data.leagueId);
  if (typeof ctx === "string") return fail(ctx);
  const { league, me } = ctx;

  const existing = data.gameId ? await loadGame(league.id, data.gameId) : null;
  if (data.gameId && !existing) return fail("That session no longer exists.");

  if (existing) {
    const blocker = editBlocker(ctx, existing);
    if (blocker) return fail(blocker);
  } else if (league.sessionPolicy === "admins" && !ctx.isAdmin) {
    return fail("In this league only admins can start a session.");
  }

  if (data.playedOn > ctx.today) return fail("A session cannot be logged for a future date.");
  const blocker = seasonBlocker(ctx, data.playedOn);
  if (blocker) return fail(blocker);
  const season = seasonForDate(ctx.seasons, data.playedOn)!;

  if (data.status === "final" && data.lines.length < 2) {
    return fail("Add at least two players before saving results.");
  }
  if (
    league.format === "tournament" &&
    data.status === "final" &&
    !positionsAreComplete(data.lines.map((l) => l.position))
  ) {
    return fail("Every player needs a unique finishing position from 1 to the number of players.");
  }

  if (!existing && !data.allowDuplicateDate) {
    const sameDay = await findGamesOnDate(league.id, data.playedOn);
    if (sameDay.length > 0) {
      return {
        ok: false,
        error: `A session on ${formatDate(data.playedOn)} is already logged.`,
        duplicateGameId: sameDay[0].id,
      };
    }
  }

  const gameBuyIn = league.format === "tournament" && data.buyIn ? data.buyIn : null;

  const outcome = await db.transaction(async (tx): Promise<SaveGameResult> => {
    const players = await tx
      .select()
      .from(leaguePlayer)
      .where(eq(leaguePlayer.leagueId, league.id));
    const byId = new Map(players.map((p) => [p.id, p]));

    const seen = new Set<string>();
    const rows: { player: Player; values: LineValues }[] = [];
    for (const line of data.lines) {
      let player: Player | undefined;
      if (line.playerId) {
        player = byId.get(line.playerId);
        if (!player) return fail("One of the players is no longer in this league.");
      } else {
        const guest = await resolveGuest(tx, league.id, players, line.guestName ?? "");
        if (typeof guest === "string") return fail(guest);
        player = guest;
      }
      if (seen.has(player.id)) return fail(`${player.displayName} is on the sheet twice.`);
      seen.add(player.id);
      rows.push({
        player,
        values: computeLine(league.format, data.status, gameBuyIn, data.lines.length, line),
      });
    }

    let gameId: string;
    if (existing) {
      gameId = existing.id;
      await tx
        .update(game)
        .set({
          seasonId: season.id,
          playedOn: data.playedOn,
          note: data.note || null,
          status: data.status,
          buyIn: gameBuyIn,
        })
        .where(eq(game.id, existing.id));
      await tx.delete(gameResult).where(eq(gameResult.gameId, existing.id));
    } else {
      const [created] = await tx
        .insert(game)
        .values({
          leagueId: league.id,
          seasonId: season.id,
          playedOn: data.playedOn,
          note: data.note || null,
          status: data.status,
          buyIn: gameBuyIn,
          createdByPlayerId: me.id,
        })
        .returning({ id: game.id });
      gameId = created.id;
    }

    if (rows.length > 0) {
      await tx.insert(gameResult).values(
        rows.map(({ player, values }) => ({ gameId, playerId: player.id, ...values })),
      );
    }

    const top =
      league.format === "tournament"
        ? rows.find((r) => r.values.position === 1)
        : [...rows].sort((a, b) => b.values.net - a.values.net)[0];

    await logActivity(tx, {
      leagueId: league.id,
      actorName: me.displayName,
      type: !existing
        ? data.status === "final"
          ? "game_logged"
          : "game_opened"
        : existing.status === "open" && data.status === "final"
          ? "game_finalised"
          : "game_edited",
      data: {
        gameId,
        playedOn: data.playedOn,
        players: rows.length,
        ...(data.status === "final" && top
          ? {
              topName: top.player.displayName,
              topValue: league.format === "tournament" ? top.values.points : top.values.net,
            }
          : {}),
      },
    });

    return { ok: true, gameId };
  });

  if (outcome.ok) revalidateLeague(league.id);
  return outcome;
}

const ownLineSchema = z.object({
  leagueId: z.string(),
  gameId: z.string(),
  buyIn: amount,
  cashOut: amount,
  rebuys: z.number().int().min(0).max(50),
  position: z.number().int().min(1).max(100).nullable(),
});

/** A member adds or updates their own line on an open scoresheet. */
export async function saveOwnLine(input: z.input<typeof ownLineSchema>): Promise<ActionResult> {
  const parsed = ownLineSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const data = parsed.data;

  const ctx = await getActionContext(data.leagueId);
  if (typeof ctx === "string") return fail(ctx);

  const existing = await loadGame(ctx.league.id, data.gameId);
  if (!existing) return fail("That session no longer exists.");
  if (existing.status !== "open") {
    return fail("This scoresheet has been finalised. Ask its creator or an admin to change it.");
  }

  const outcome = await db.transaction(async (tx) => {
    const others = await tx
      .select()
      .from(gameResult)
      .where(and(eq(gameResult.gameId, existing.id), ne(gameResult.playerId, ctx.me.id)));

    if (
      ctx.league.format === "tournament" &&
      data.position !== null &&
      others.some((o) => o.position === data.position)
    ) {
      return `Someone else already has position ${data.position}.`;
    }

    const values = computeLine(
      ctx.league.format,
      "open",
      existing.buyIn,
      others.length + 1,
      data,
    );
    const [mine] = await tx
      .select({ id: gameResult.id })
      .from(gameResult)
      .where(and(eq(gameResult.gameId, existing.id), eq(gameResult.playerId, ctx.me.id)));

    if (mine) {
      await tx.update(gameResult).set(values).where(eq(gameResult.id, mine.id));
    } else {
      await tx
        .insert(gameResult)
        .values({ gameId: existing.id, playerId: ctx.me.id, ...values });
      await logActivity(tx, {
        leagueId: ctx.league.id,
        actorName: ctx.me.displayName,
        type: "game_line_added",
        data: { gameId: existing.id, playedOn: existing.playedOn },
      });
    }
    return null;
  });

  if (outcome) return fail(outcome);
  revalidateLeague(ctx.league.id);
  return { ok: true };
}

export async function removeOwnLine(leagueId: string, gameId: string): Promise<ActionResult> {
  const ctx = await getActionContext(leagueId);
  if (typeof ctx === "string") return fail(ctx);

  const existing = await loadGame(ctx.league.id, gameId);
  if (!existing) return fail("That session no longer exists.");
  if (existing.status !== "open") return fail("This scoresheet has been finalised.");

  await db
    .delete(gameResult)
    .where(and(eq(gameResult.gameId, existing.id), eq(gameResult.playerId, ctx.me.id)));
  revalidateLeague(ctx.league.id);
  return { ok: true };
}

/** Locks in an open scoresheet so it counts on the leaderboard. */
export async function finaliseGame(leagueId: string, gameId: string): Promise<ActionResult> {
  const ctx = await getActionContext(leagueId);
  if (typeof ctx === "string") return fail(ctx);

  const existing = await loadGame(ctx.league.id, gameId);
  if (!existing) return fail("That session no longer exists.");
  const blocker = editBlocker(ctx, existing);
  if (blocker) return fail(blocker);
  if (existing.status === "final") return { ok: true };

  const outcome = await db.transaction(async (tx) => {
    const lines = await tx
      .select({ result: gameResult, name: leaguePlayer.displayName })
      .from(gameResult)
      .innerJoin(leaguePlayer, eq(gameResult.playerId, leaguePlayer.id))
      .where(eq(gameResult.gameId, existing.id));

    if (lines.length < 2) return "A scoresheet needs at least two players before it can be finalised.";

    const isTournament = ctx.league.format === "tournament";
    if (isTournament && !positionsAreComplete(lines.map((l) => l.result.position))) {
      return "Every player needs a unique finishing position from 1 to the number of players. Edit the sheet to fix the order.";
    }

    if (isTournament) {
      for (const line of lines) {
        await tx
          .update(gameResult)
          .set({ points: tournamentPoints(line.result.position!, lines.length) })
          .where(eq(gameResult.id, line.result.id));
      }
    }
    await tx.update(game).set({ status: "final" }).where(eq(game.id, existing.id));

    const top = isTournament
      ? lines.find((l) => l.result.position === 1)
      : [...lines].sort((a, b) => b.result.net - a.result.net)[0];
    await logActivity(tx, {
      leagueId: ctx.league.id,
      actorName: ctx.me.displayName,
      type: "game_finalised",
      data: {
        gameId: existing.id,
        playedOn: existing.playedOn,
        players: lines.length,
        ...(top
          ? {
              topName: top.name,
              topValue: isTournament
                ? tournamentPoints(1, lines.length)
                : top.result.net,
            }
          : {}),
      },
    });
    return null;
  });

  if (outcome) return fail(outcome);
  revalidateLeague(ctx.league.id);
  return { ok: true };
}

export async function deleteGame(leagueId: string, gameId: string): Promise<ActionResult> {
  const ctx = await getActionContext(leagueId);
  if (typeof ctx === "string") return fail(ctx);

  const existing = await loadGame(ctx.league.id, gameId);
  if (!existing) return { ok: true };
  const blocker = editBlocker(ctx, existing);
  if (blocker) return fail(blocker);

  await db.transaction(async (tx) => {
    await tx.delete(game).where(eq(game.id, existing.id));
    await logActivity(tx, {
      leagueId: ctx.league.id,
      actorName: ctx.me.displayName,
      type: "game_deleted",
      data: { playedOn: existing.playedOn },
    });
  });

  revalidateLeague(ctx.league.id);
  return { ok: true };
}
