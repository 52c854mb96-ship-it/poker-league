"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/db";
import { leaguePlayer } from "@/db/schema";
import { auth } from "@/lib/auth";
import { getOptionalUser } from "@/lib/session";
import { fail, firstIssue, NOT_SIGNED_IN, type ActionResult } from "./shared";

const nameSchema = z
  .string()
  .trim()
  .min(2, "Use a name of at least 2 characters.")
  .max(40, "Keep your name under 40 characters.");

/** Renames the account and every league identity that belongs to it. */
export async function updateDisplayName(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getOptionalUser();
  if (!user) return fail(NOT_SIGNED_IN);

  const parsed = nameSchema.safeParse(formData.get("name"));
  if (!parsed.success) return fail(firstIssue(parsed.error));

  await auth.api.updateUser({ body: { name: parsed.data }, headers: await headers() });
  await db
    .update(leaguePlayer)
    .set({ displayName: parsed.data })
    .where(eq(leaguePlayer.userId, user.id));

  revalidatePath("/", "layout");
  return { ok: true };
}
