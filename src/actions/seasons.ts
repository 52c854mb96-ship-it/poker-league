"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { game, season } from "@/db/schema";
import { logActivity } from "@/lib/data/activity";
import { formatDate, isIsoDate } from "@/lib/dates";
import type { Season } from "@/lib/data/leagues";
import { ADMIN_ONLY, fail, firstIssue, getActionContext, type ActionResult } from "./shared";

const seasonSchema = z
  .object({
    leagueId: z.string(),
    seasonId: z.string().optional(),
    name: z
      .string()
      .trim()
      .min(1, "Give the season a name.")
      .max(40, "Keep the season name under 40 characters."),
    startsOn: z.string().refine(isIsoDate, "Enter a valid start date."),
    endsOn: z.string().refine(isIsoDate, "Enter a valid end date."),
  })
  .refine((v) => v.endsOn >= v.startsOn, "The season must end after it starts.");

function findOverlap(
  seasons: Season[],
  candidate: { startsOn: string; endsOn: string },
  ignoreId?: string,
): Season | undefined {
  return seasons.find(
    (s) =>
      s.id !== ignoreId && s.startsOn <= candidate.endsOn && candidate.startsOn <= s.endsOn,
  );
}

export async function saveSeason(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = seasonSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const input = parsed.data;

  const ctx = await getActionContext(input.leagueId);
  if (typeof ctx === "string") return fail(ctx);
  if (!ctx.isAdmin) return fail(ADMIN_ONLY);

  const overlap = findOverlap(ctx.seasons, input, input.seasonId);
  if (overlap) {
    return fail(
      `Those dates overlap ${overlap.name} (${formatDate(overlap.startsOn)} – ${formatDate(overlap.endsOn)}). Seasons cannot overlap.`,
    );
  }

  if (!input.seasonId) {
    await db.transaction(async (tx) => {
      await tx.insert(season).values({
        leagueId: ctx.league.id,
        name: input.name,
        startsOn: input.startsOn,
        endsOn: input.endsOn,
      });
      await logActivity(tx, {
        leagueId: ctx.league.id,
        actorName: ctx.me.displayName,
        type: "season_created",
        data: { seasonName: input.name, startsOn: input.startsOn, endsOn: input.endsOn },
      });
    });
  } else {
    const existing = ctx.seasons.find((s) => s.id === input.seasonId);
    if (!existing) return fail("That season no longer exists.");

    const [outside] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(game)
      .where(
        and(
          eq(game.seasonId, existing.id),
          sql`(${game.playedOn} < ${input.startsOn} or ${game.playedOn} > ${input.endsOn})`,
        ),
      );
    if (outside.count > 0) {
      return fail(
        `${outside.count} logged session${outside.count === 1 ? "" : "s"} would fall outside those dates. Widen the dates or move those sessions first.`,
      );
    }

    await db.transaction(async (tx) => {
      await tx
        .update(season)
        .set({
          name: input.name,
          startsOn: input.startsOn,
          endsOn: input.endsOn,
          // Extending a finished season reopens it; it closes again by date.
          closedAt: input.endsOn >= ctx.today ? null : existing.closedAt,
        })
        .where(eq(season.id, existing.id));
      await logActivity(tx, {
        leagueId: ctx.league.id,
        actorName: ctx.me.displayName,
        type: "season_updated",
        data: { seasonName: input.name, startsOn: input.startsOn, endsOn: input.endsOn },
      });
    });
  }

  revalidatePath(`/leagues/${ctx.league.id}`, "layout");
  return { ok: true };
}

export async function deleteSeason(leagueId: string, seasonId: string): Promise<ActionResult> {
  const ctx = await getActionContext(leagueId);
  if (typeof ctx === "string") return fail(ctx);
  if (!ctx.isAdmin) return fail(ADMIN_ONLY);

  const existing = ctx.seasons.find((s) => s.id === seasonId);
  if (!existing) return fail("That season no longer exists.");

  const [used] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(game)
    .where(eq(game.seasonId, existing.id));
  if (used.count > 0) {
    return fail("This season has logged sessions. Delete those first if you really want it gone.");
  }

  await db.delete(season).where(eq(season.id, existing.id));
  revalidatePath(`/leagues/${ctx.league.id}`, "layout");
  return { ok: true };
}
