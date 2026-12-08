import "server-only";
import { and, asc, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/db";
import { league, leaguePlayer, user } from "@/db/schema";
import { deleteImage } from "@/lib/images";
import { logActivity } from "./activity";

export const DELETED_PLAYER_NAME = "Deleted player";

/**
 * Runs just before an account is deleted. Past results stay on the
 * leaderboards under an anonymous name; leagues are handed to another member
 * or removed when nobody else is left.
 */
export async function handleAccountDeletion(userId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [account] = await tx.select({ image: user.image }).from(user).where(eq(user.id, userId));
    await deleteImage(tx, account?.image);

    const memberships = await tx
      .select()
      .from(leaguePlayer)
      .where(eq(leaguePlayer.userId, userId));

    for (const membership of memberships) {
      const others = await tx
        .select()
        .from(leaguePlayer)
        .where(
          and(
            eq(leaguePlayer.leagueId, membership.leagueId),
            eq(leaguePlayer.status, "active"),
            isNotNull(leaguePlayer.userId),
            ne(leaguePlayer.id, membership.id),
          ),
        )
        .orderBy(asc(leaguePlayer.joinedAt));

      if (membership.status === "active" && others.length === 0) {
        const [solo] = await tx
          .delete(league)
          .where(eq(league.id, membership.leagueId))
          .returning({ image: league.image });
        await deleteImage(tx, solo?.image);
        continue;
      }

      const needsNewAdmin =
        membership.status === "active" &&
        membership.role === "admin" &&
        !others.some((p) => p.role === "admin");
      if (needsNewAdmin) {
        const heir = others[0];
        await tx
          .update(leaguePlayer)
          .set({ role: "admin" })
          .where(eq(leaguePlayer.id, heir.id));
        await logActivity(tx, {
          leagueId: membership.leagueId,
          actorName: null,
          type: "role_changed",
          data: { name: heir.displayName, role: "admin" },
        });
      }

      await tx
        .update(leaguePlayer)
        .set({
          userId: null,
          displayName: DELETED_PLAYER_NAME,
          role: "guest",
          status: "left",
        })
        .where(eq(leaguePlayer.id, membership.id));
    }
  });
}
