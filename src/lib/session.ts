import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type CurrentUser = { id: string; name: string; email: string; image: string | null };

/** The signed-in user, or null. Deduplicated within one request. */
export const getOptionalUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email, image } = session.user;
  return { id, name, email, image: image ?? null };
});

/** The signed-in user. Sends visitors to the sign-in page. */
export async function requireUser(next?: string): Promise<CurrentUser> {
  const user = await getOptionalUser();
  if (!user) {
    redirect(next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in");
  }
  return user;
}

/** Only same-site paths are allowed as post-login destinations. */
export function safeNextPath(next: string | undefined | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return "/leagues";
  }
  return next;
}
