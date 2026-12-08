import type { Metadata } from "next";
import { Suspense } from "react";
import { GameList } from "@/components/game-list";
import { resolveSeason, SeasonPicker } from "@/components/season-picker";
import { ListSkeleton } from "@/components/skeletons";
import { EmptyState, LinkButton } from "@/components/ui";
import { listGames } from "@/lib/data/games";
import { getLeagueContext } from "@/lib/data/leagues";

export const metadata: Metadata = { title: "Sessions" };

async function Sessions({ params, searchParams }: PageProps<"/leagues/[leagueId]/sessions">) {
  const { leagueId } = await params;
  const ctx = await getLeagueContext(leagueId);
  const selected = resolveSeason(ctx, (await searchParams).season);
  const games = await listGames({ leagueId, seasonId: selected.season?.id });
  const canLog = ctx.league.sessionPolicy === "members" || ctx.isAdmin;

  return (
    <div className="flex flex-col gap-5">
      <SeasonPicker ctx={ctx} selected={selected} basePath={`/leagues/${leagueId}/sessions`} />
      {games.length > 0 ? (
        <GameList
          games={games}
          leagueId={leagueId}
          format={ctx.league.format}
          currency={ctx.league.currency}
        />
      ) : (
        <EmptyState
          title="No sessions logged"
          action={
            canLog ? (
              <LinkButton href={`/leagues/${leagueId}/sessions/new`}>Log a session</LinkButton>
            ) : undefined
          }
        >
          {selected.season
            ? `Nothing has been recorded for ${selected.season.name} yet.`
            : "Nothing has been recorded in this league yet."}
        </EmptyState>
      )}
    </div>
  );
}

export default function SessionsPage(props: PageProps<"/leagues/[leagueId]/sessions">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <Sessions {...props} />
    </Suspense>
  );
}
