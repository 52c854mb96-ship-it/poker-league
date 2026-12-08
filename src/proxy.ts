import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Fast, optimistic redirects based only on whether a session cookie exists.
 * Real authorization happens on the server in every page and action.
 */
export function proxy(request: NextRequest) {
  const hasSessionCookie = Boolean(getSessionCookie(request));
  const { pathname, search } = request.nextUrl;

  if (pathname === "/") {
    // Background prefetches of the home link must get the home page itself;
    // redirecting them makes the router ask /leagues for the wrong page.
    if (request.headers.has("next-router-prefetch")) return NextResponse.next();
    return hasSessionCookie
      ? NextResponse.redirect(new URL("/leagues", request.url))
      : NextResponse.next();
  }

  if (!hasSessionCookie) {
    const signIn = new URL("/sign-in", request.url);
    signIn.searchParams.set("next", pathname + search);
    return NextResponse.redirect(signIn);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/leagues/:path*", "/profile/:path*"],
};
