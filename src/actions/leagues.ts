"use server";

import { and, eq, isNotNull, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { league, leaguePlayer, season } from "@/db/schema";
import { logActivity } from "@/lib/data/activity";
import { countryForTimeZone, isCountryCode } from "@/lib/countries";
import { isIsoDate, isValidTimeZone } from "@/lib/dates";
import { deleteImage, storeImage } from "@/lib/images";
import { generateInviteCode, normaliseInviteCode } from "@/lib/invite";
import { CURRENCY_CODES } from "@/lib/money";
import { getOptionalUser } from "@/lib/session";
import {
  ADMIN_ONLY,
  fail,
  firstIssue,
  getActionContext,
  NOT_SIGNED_IN,
  type ActionResult,
} from "./shared";

/** A generous cap that stops one account from mass-creating leagues. */
const MAX_LEAGUES_PER_USER = 30;

async function atLeagueLimit(userId: string): Promise<boolean> {
  const memberships = await db
    .select({ id: leaguePlayer.id })
    .from(leaguePlayer)
    .where(and(eq(leaguePlayer.userId, userId), eq(leaguePlayer.status, "active")));
  return memberships.length >= MAX_LEAGUES_PER_USER;
}

const TOO_MANY_LEAGUES = `You can be in at most ${MAX_LEAGUES_PER_USER} leagues at once. Leave one first.`;

const leagueName = z
  .string()
  .trim()
  .min(2, "Give the league a name of at least 2 characters.")
  .max(50, "Keep the league name under 50 characters.");

const tagline = z
  .string()
  .trim()
  .max(80, "Keep the tagline under 80 characters.")
  .optional()
  .transform((value) => value || null);

const isoDate = z.string().refine(isIsoDate, "Enter a valid date.");

const createSchema = z
  .object({
    name: leagueName,
    tagline,
    format: z.enum(["cash", "tournament"], "Choose cash games or tournaments."),
    currency: z.string().refine((c) => CURRENCY_CODES.includes(c), "Choose a currency."),
    timezone: z.string().refine(isValidTimeZone).catch("UTC"),
    seasonName: z
      .string()
      .trim()
      .min(1, "Give the first season a name.")
      .max(40, "Keep the season name under 40 characters."),
    startsOn: isoDate,
    endsOn: isoDate,
  })
  .refine((v) => v.endsOn >= v.startsOn, "The season must end after it starts.");

export async function createLeague(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getOptionalUser();
  if (!user) return fail(NOT_SIGNED_IN);

  const parsed = createSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const input = parsed.data;
  if (await atLeagueLimit(user.id)) return fail(TOO_MANY_LEAGUES);

  const leagueId = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(league)
      .values({
        name: input.name,
        tagline: input.tagline,
        format: input.format,
        currency: input.currency,
        timezone: input.timezone,
        // Where the creator's device is. An admin can correct it in settings.
        country: countryForTimeZone(input.timezone),
        inviteCode: generateInviteCode(),
      })
      .returning({ id: league.id });

    await tx.insert(leaguePlayer).values({
      leagueId: created.id,
      userId: user.id,
      displayName: user.name,
      role: "admin",
    });
    await tx.insert(season).values({
      leagueId: created.id,
      name: input.seasonName,
      startsOn: input.startsOn,
      endsOn: input.endsOn,
    });
    await logActivity(tx, {
      leagueId: created.id,
      actorName: user.name,
      type: "league_created",
      data: { leagueName: input.name },
    });
    return created.id;
  });

  revalidatePath("/leagues");
  redirect(`/leagues/${leagueId}?welcome=1`);
}

export async function joinLeague(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getOptionalUser();
  if (!user) return fail(NOT_SIGNED_IN);

  const code = normaliseInviteCode(String(formData.get("code") ?? ""));
  if (code.length !== 8) return fail("Invite codes are 8 characters, like K7M2-9XQP.");

  const [found] = await db.select().from(league).where(eq(league.inviteCode, code));
  if (!found) return fail("No league uses that code. Check it with whoever invited you.");

  const [existing] = await db
    .select()
    .from(leaguePlayer)
    .where(and(eq(leaguePlayer.leagueId, found.id), eq(leaguePlayer.userId, user.id)));

  if (existing?.status === "active") redirect(`/leagues/${found.id}`);
  if (await atLeagueLimit(user.id)) return fail(TOO_MANY_LEAGUES);

  await db.transaction(async (tx) => {
    if (existing) {
      // Coming back: earlier results are still attached to this player.
      await tx
        .update(leaguePlayer)
        .set({ status: "active", role: "member", displayName: user.name })
        .where(eq(leaguePlayer.id, existing.id));
    } else {
      await tx.insert(leaguePlayer).values({
        leagueId: found.id,
        userId: user.id,
        displayName: user.name,
        role: "member",
      });
    }
    await logActivity(tx, {
      leagueId: found.id,
      actorName: user.name,
      type: "member_joined",
    });
  });

  revalidatePath("/leagues");
  redirect(`/leagues/${found.id}`);
}

const settingsSchema = z.object({
  leagueId: z.string(),
  name: leagueName,
  tagline,
  currency: z.string().refine((c) => CURRENCY_CODES.includes(c), "Choose a currency."),
  sessionPolicy: z.enum(["members", "admins"]),
  country: z
    .string()
    .refine((code) => code === "" || isCountryCode(code), "Choose a country from the list.")
    .transform((code) => code || null),
});

export async function updateLeagueSettings(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const input = parsed.data;

  const ctx = await getActionContext(input.leagueId);
  if (typeof ctx === "string") return fail(ctx);
  if (!ctx.isAdmin) return fail(ADMIN_ONLY);

  await db
    .update(league)
    .set({
      name: input.name,
      tagline: input.tagline,
      currency: input.currency,
      sessionPolicy: input.sessionPolicy,
      country: input.country,
    })
    .where(eq(league.id, ctx.league.id));

  revalidatePath(`/leagues/${ctx.league.id}`, "layout");
  revalidatePath("/leagues");
  return { ok: true };
}

export async function regenerateInviteCode(leagueId: string): Promise<ActionResult> {
  const ctx = await getActionContext(leagueId);
  if (typeof ctx === "string") return fail(ctx);
  if (!ctx.isAdmin) return fail(ADMIN_ONLY);

  await db.transaction(async (tx) => {
    await tx
      .update(league)
      .set({ inviteCode: generateInviteCode() })
      .where(eq(league.id, ctx.league.id));
    await logActivity(tx, {
      leagueId: ctx.league.id,
      actorName: ctx.me.displayName,
      type: "invite_regenerated",
    });
  });

  revalidatePath(`/leagues/${ctx.league.id}`, "layout");
  return { ok: true };
}

export async function deleteLeague(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const ctx = await getActionContext(String(formData.get("leagueId") ?? ""));
  if (typeof ctx === "string") return fail(ctx);
  if (!ctx.isAdmin) return fail(ADMIN_ONLY);

  const typed = String(formData.get("confirm") ?? "").trim();
  if (typed !== ctx.league.name) {
    return fail("Type the league name exactly to confirm.");
  }

  await db.delete(league).where(eq(league.id, ctx.league.id));
  await deleteImage(db, ctx.league.image);
  revalidatePath("/leagues");
  redirect("/leagues");
}

export async function updateLeaguePicture(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionContext(String(formData.get("leagueId") ?? ""));
  if (typeof ctx === "string") return fail(ctx);
  if (!ctx.isAdmin) return fail(ADMIN_ONLY);

  const stored = await storeImage(db, formData.get("picture"));
  if ("error" in stored) return fail(stored.error);

  await db.update(league).set({ image: stored.url }).where(eq(league.id, ctx.league.id));
  await deleteImage(db, ctx.league.image);
  revalidatePath(`/leagues/${ctx.league.id}`, "layout");
  revalidatePath("/leagues");
  return { ok: true };
}

export async function removeLeaguePicture(leagueId: string): Promise<ActionResult> {
  const ctx = await getActionContext(leagueId);
  if (typeof ctx === "string") return fail(ctx);
  if (!ctx.isAdmin) return fail(ADMIN_ONLY);

  await db.update(league).set({ image: null }).where(eq(league.id, ctx.league.id));
  await deleteImage(db, ctx.league.image);
  revalidatePath(`/leagues/${ctx.league.id}`, "layout");
  revalidatePath("/leagues");
  return { ok: true };
}

export async function leaveLeague(leagueId: string): Promise<ActionResult> {
  const ctx = await getActionContext(leagueId);
  if (typeof ctx === "string") return fail(ctx);

  const others = await db
    .select()
    .from(leaguePlayer)
    .where(
      and(
        eq(leaguePlayer.leagueId, ctx.league.id),
        eq(leaguePlayer.status, "active"),
        isNotNull(leaguePlayer.userId),
        ne(leaguePlayer.id, ctx.me.id),
      ),
    );

  if (others.length === 0) {
    // Nobody would be able to open the league again, so it goes too.
    await db.delete(league).where(eq(league.id, ctx.league.id));
    await deleteImage(db, ctx.league.image);
  } else {
    if (ctx.isAdmin && !others.some((p) => p.role === "admin")) {
      return fail("You are the only admin. Make another member an admin before leaving.");
    }
    await db.transaction(async (tx) => {
      await tx
        .update(leaguePlayer)
        .set({ status: "left", role: "member" })
        .where(eq(leaguePlayer.id, ctx.me.id));
      await logActivity(tx, {
        leagueId: ctx.league.id,
        actorName: ctx.me.displayName,
        type: "member_left",
      });
    });
  }

  revalidatePath("/leagues");
  redirect("/leagues");
}
