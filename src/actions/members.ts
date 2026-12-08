"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { game, gameResult, leaguePlayer } from "@/db/schema";
import { logActivity } from "@/lib/data/activity";
import { isUuid } from "@/lib/data/leagues";
import { ADMIN_ONLY, fail, firstIssue, getActionContext, type ActionResult } from "./shared";

async function loadTarget(leagueId: string, playerId: string) {
  if (!isUuid(playerId)) return null;
  const [target] = await db
    .select()
    .from(leaguePlayer)
    .where(and(eq(leaguePlayer.id, playerId), eq(leaguePlayer.leagueId, leagueId)));
  return target ?? null;
}

async function countActiveAdmins(leagueId: string): Promise<number> {
  const admins = await db
    .select({ id: leaguePlayer.id })
    .from(leaguePlayer)
    .where(
      and(
        eq(leaguePlayer.leagueId, leagueId),
        eq(leaguePlayer.status, "active"),
        eq(leaguePlayer.role, "admin"),
      ),
    );
  return admins.length;
}

export async function setMemberRole(
  leagueId: string,
  playerId: string,
  role: "admin" | "member",
): Promise<ActionResult> {
  const ctx = await getActionContext(leagueId);
  if (typeof ctx === "string") return fail(ctx);
  if (!ctx.isAdmin) return fail(ADMIN_ONLY);
  if (role !== "admin" && role !== "member") return fail("Unknown role.");

  const target = await loadTarget(ctx.league.id, playerId);
  if (!target || target.status !== "active" || !target.userId) {
    return fail("That member is no longer in the league.");
  }
  if (target.role === role) return { ok: true };
  if (role === "member" && (await countActiveAdmins(ctx.league.id)) <= 1) {
    return fail("A league needs at least one admin.");
  }

  await db.transaction(async (tx) => {
    await tx.update(leaguePlayer).set({ role }).where(eq(leaguePlayer.id, target.id));
    await logActivity(tx, {
      leagueId: ctx.league.id,
      actorName: ctx.me.displayName,
      type: "role_changed",
      data: { name: target.displayName, role },
    });
  });

  revalidatePath(`/leagues/${ctx.league.id}`, "layout");
  return { ok: true };
}

export async function removeMember(leagueId: string, playerId: string): Promise<ActionResult> {
  const ctx = await getActionContext(leagueId);
  if (typeof ctx === "string") return fail(ctx);
  if (!ctx.isAdmin) return fail(ADMIN_ONLY);

  const target = await loadTarget(ctx.league.id, playerId);
  if (!target || target.status !== "active") return fail("That player is no longer in the league.");
  if (target.id === ctx.me.id) return fail("Use Leave league to remove yourself.");

  await db.transaction(async (tx) => {
    if (target.role === "guest") {
      const played = await tx
        .select({ id: gameResult.id })
        .from(gameResult)
        .where(eq(gameResult.playerId, target.id))
        .limit(1);
      if (played.length === 0) {
        await tx.delete(leaguePlayer).where(eq(leaguePlayer.id, target.id));
        return;
      }
    }
    // Results stay on the leaderboard; the player just loses access.
    await tx
      .update(leaguePlayer)
      .set({ status: "removed", role: target.role === "guest" ? "guest" : "member" })
      .where(eq(leaguePlayer.id, target.id));
    await logActivity(tx, {
      leagueId: ctx.league.id,
      actorName: ctx.me.displayName,
      type: "member_removed",
      data: { name: target.displayName },
    });
  });

  revalidatePath(`/leagues/${ctx.league.id}`, "layout");
  return { ok: true };
}

const renameSchema = z.object({
  leagueId: z.string(),
  playerId: z.string(),
  name: z
    .string()
    .trim()
    .min(1, "Enter a name.")
    .max(40, "Keep names under 40 characters."),
});

export async function renameGuest(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = renameSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(firstIssue(parsed.error));

  const ctx = await getActionContext(parsed.data.leagueId);
  if (typeof ctx === "string") return fail(ctx);
  if (!ctx.isAdmin) return fail(ADMIN_ONLY);

  const target = await loadTarget(ctx.league.id, parsed.data.playerId);
  if (!target || target.role !== "guest" ) return fail("Only guests can be renamed here.");

  await db
    .update(leaguePlayer)
    .set({ displayName: parsed.data.name })
    .where(eq(leaguePlayer.id, target.id));

  revalidatePath(`/leagues/${ctx.league.id}`, "layout");
  return { ok: true };
}

/**
 * Hands a guest's history to a member who has since signed up. Refused when
 * both appear on the same scoresheet, because one person cannot have two
 * lines in one night.
 */
export async function linkGuestToMember(
  leagueId: string,
  guestId: string,
  memberId: string,
): Promise<ActionResult> {
  const ctx = await getActionContext(leagueId);
  if (typeof ctx === "string") return fail(ctx);
  if (!ctx.isAdmin) return fail(ADMIN_ONLY);

  const guest = await loadTarget(ctx.league.id, guestId);
  const member = await loadTarget(ctx.league.id, memberId);
  if (!guest || guest.role !== "guest" || guest.userId) return fail("Pick a guest to link.");
  if (!member || !member.userId || member.status !== "active") {
    return fail("Pick an active member to receive the guest's results.");
  }

  const outcome = await db.transaction(async (tx) => {
    const guestGames = await tx
      .select({ gameId: gameResult.gameId })
      .from(gameResult)
      .where(eq(gameResult.playerId, guest.id));
    const gameIds = guestGames.map((g) => g.gameId);

    if (gameIds.length > 0) {
      const clashes = await tx
        .select({ playedOn: game.playedOn })
        .from(gameResult)
        .innerJoin(game, eq(gameResult.gameId, game.id))
        .where(and(eq(gameResult.playerId, member.id), inArray(gameResult.gameId, gameIds)));
      if (clashes.length > 0) {
        return `${member.displayName} and ${guest.displayName} both appear on the ${clashes[0].playedOn} scoresheet, so they cannot be the same person.`;
      }
      await tx
        .update(gameResult)
        .set({ playerId: member.id })
        .where(eq(gameResult.playerId, guest.id));
    }

    await tx
      .update(game)
      .set({ createdByPlayerId: member.id })
      .where(eq(game.createdByPlayerId, guest.id));
    await tx.delete(leaguePlayer).where(eq(leaguePlayer.id, guest.id));
    await logActivity(tx, {
      leagueId: ctx.league.id,
      actorName: ctx.me.displayName,
      type: "guest_linked",
      data: { guestName: guest.displayName, name: member.displayName, games: gameIds.length },
    });
    return null;
  });

  if (outcome) return fail(outcome);
  revalidatePath(`/leagues/${ctx.league.id}`, "layout");
  return { ok: true };
}
