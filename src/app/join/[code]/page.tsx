import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { and, eq } from "drizzle-orm";
import { JoinForm } from "@/components/join-form";
import { FollowTheLaw } from "@/components/local-rules";
import { SiteFooter } from "@/components/site-footer";
import { Badge, Card, LeagueEmblem, LinkButton, LogoMark } from "@/components/ui";
import { db } from "@/db";
import { leaguePlayer } from "@/db/schema";
import { APP_NAME } from "@/lib/brand";
import { leagueCountry } from "@/lib/countries";
import { getLeagueByInviteCode } from "@/lib/data/leagues";
import { normaliseInviteCode } from "@/lib/invite";
import { getOptionalUser } from "@/lib/session";

export const metadata: Metadata = { title: "Join a league" };

async function Invite({ params }: { params: Promise<{ code: string }> }) {
  const code = normaliseInviteCode((await params).code);
  const [league, user] = await Promise.all([getLeagueByInviteCode(code), getOptionalUser()]);

  if (!league) {
    return (
      <Card className="flex flex-col gap-4 p-6">
        <h1 className="font-display text-[24px] leading-tight">This invite does not work</h1>
        <p className="text-[15px] leading-snug text-muted">
          The code may have been mistyped, or the league admin replaced it with a
          new one. Ask them for the current link.
        </p>
        <LinkButton href={user ? "/leagues" : "/"} variant="secondary">
          {user ? "Back to your leagues" : "Go to the home page"}
        </LinkButton>
      </Card>
    );
  }

  if (user) {
    const [membership] = await db
      .select({ status: leaguePlayer.status })
      .from(leaguePlayer)
      .where(and(eq(leaguePlayer.leagueId, league.id), eq(leaguePlayer.userId, user.id)));
    if (membership?.status === "active") redirect(`/leagues/${league.id}`);
  }

  const next = `/join/${code}`;
  return (
    <Card className="flex flex-col gap-5 p-6">
      <div>
        <LeagueEmblem name={league.name} image={league.image} size={64} />
        <p className="mt-4 text-sm text-muted">You are invited to join</p>
        <h1 className="mt-0.5 font-display text-[28px] leading-tight">{league.name}</h1>
        {league.tagline ? <p className="mt-1 text-[15px] text-muted">{league.tagline}</p> : null}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
          <Badge tone={league.format === "cash" ? "felt" : "gold"}>
            {league.format === "cash" ? "Cash games" : "Tournaments"}
          </Badge>
          <span>
            {league.members} member{league.members === 1 ? "" : "s"}
          </span>
        </div>
      </div>
      {user ? (
        <JoinForm code={code} label={`Join as ${user.name}`} />
      ) : (
        <div className="flex flex-col gap-2.5">
          <LinkButton href={`/sign-up?next=${encodeURIComponent(next)}`}>
            Create an account to join
          </LinkButton>
          <LinkButton href={`/sign-in?next=${encodeURIComponent(next)}`} variant="secondary">
            I already have an account
          </LinkButton>
        </div>
      )}
      <FollowTheLaw country={leagueCountry(league)} verb="joining" />
    </Card>
  );
}

export default function JoinPage({ params }: PageProps<"/join/[code]">) {
  return (
    <>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-5 pb-12 pt-10 sm:pt-16">
        <Link href="/" className="mb-8 flex items-center gap-2.5 self-start font-semibold tracking-tight">
          <LogoMark />
          {APP_NAME}
        </Link>
        <Suspense fallback={<div className="skeleton h-56" />}>
          <Invite params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
