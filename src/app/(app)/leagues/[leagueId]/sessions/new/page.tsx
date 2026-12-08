import type { Metadata } from "next";
import { Suspense } from "react";
import { LocalRulesNote } from "@/components/local-rules";
import { ScoresheetForm } from "@/components/scoresheet-form";
import { PageSkeleton } from "@/components/skeletons";
import { EmptyState, LinkButton, PageTitle } from "@/components/ui";
import { getLeagueContext, listPlayers, seasonForDate } from "@/lib/data/leagues";

export const metadata: Metadata = { title: "Log a session" };

async function NewSession({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  const ctx = await getLeagueContext(leagueId);

  if (ctx.league.sessionPolicy === "admins" && !ctx.isAdmin) {
    return (
      <EmptyState title="Only admins log sessions here">
        This league is set up so that admins start every session. Ask one of
        them to log the game night.
      </EmptyState>
    );
  }

  if (!seasonForDate(ctx.seasons, ctx.today) && !ctx.seasons.some((s) => s.startsOn <= ctx.today)) {
    return (
      <EmptyState
        title="The season has not started"
        action={
          ctx.isAdmin ? (
            <LinkButton href={`/leagues/${leagueId}/seasons`}>Manage seasons</LinkButton>
          ) : undefined
        }
      >
        Sessions can be logged once a season is running. An admin can change the
        season dates.
      </EmptyState>
    );
  }

  const players = (await listPlayers(leagueId))
    .filter((p) => p.status === "active")
    .map((p) => ({ id: p.id, name: p.displayName, isGuest: p.role === "guest", image: p.image }));

  return (
    <>
      <LocalRulesNote country={ctx.country} />
      <ScoresheetForm
        leagueId={leagueId}
        format={ctx.league.format}
        currency={ctx.league.currency}
        country={ctx.country}
        today={ctx.today}
        players={players}
      />
    </>
  );
}

export default function NewSessionPage({ params }: PageProps<"/leagues/[leagueId]/sessions/new">) {
  return (
    <div className="flex flex-col gap-6">
      <PageTitle title="Log a session" />
      <Suspense fallback={<PageSkeleton />}>
        <NewSession params={params} />
      </Suspense>
    </div>
  );
}
