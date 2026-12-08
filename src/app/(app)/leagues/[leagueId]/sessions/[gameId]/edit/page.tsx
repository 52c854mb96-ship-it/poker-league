import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ScoresheetForm } from "@/components/scoresheet-form";
import { PageSkeleton } from "@/components/skeletons";
import { EmptyState, PageTitle } from "@/components/ui";
import { getGame } from "@/lib/data/games";
import { getLeagueContext, isUuid, listPlayers, seasonForDate } from "@/lib/data/leagues";

export const metadata: Metadata = { title: "Edit session" };

async function EditSession({
  params,
}: {
  params: Promise<{ leagueId: string; gameId: string }>;
}) {
  const { leagueId, gameId } = await params;
  const ctx = await getLeagueContext(leagueId);
  if (!isUuid(gameId)) notFound();
  const game = await getGame(leagueId, gameId);
  if (!game) notFound();

  const season = seasonForDate(ctx.seasons, game.playedOn);
  const seasonLocked = Boolean(season && season.endsOn < ctx.today && !ctx.isAdmin);
  if ((!ctx.isAdmin && game.createdByPlayerId !== ctx.me.id) || seasonLocked) {
    return (
      <EmptyState title="You cannot edit this session">
        {seasonLocked
          ? "Its season has finished, so only an admin can change the results."
          : "Only the person who started it or a league admin can change it."}
      </EmptyState>
    );
  }

  const onSheet = new Set(game.lines.map((l) => l.playerId));
  const players = (await listPlayers(leagueId))
    .filter((p) => p.status === "active" || onSheet.has(p.id))
    .map((p) => ({ id: p.id, name: p.displayName, isGuest: p.role === "guest", image: p.image }));

  return (
    <ScoresheetForm
      leagueId={leagueId}
      format={ctx.league.format}
      currency={ctx.league.currency}
      country={ctx.country}
      today={ctx.today}
      players={players}
      initial={{
        gameId: game.id,
        playedOn: game.playedOn,
        note: game.note ?? "",
        status: game.status,
        buyIn: game.buyIn,
        lines: game.lines.map((line) => ({
          playerId: line.playerId,
          name: line.name,
          isGuest: line.isGuest,
          buyIn: line.buyIn,
          cashOut: line.cashOut,
          rebuys: line.rebuys,
        })),
      }}
    />
  );
}

export default function EditSessionPage({
  params,
}: PageProps<"/leagues/[leagueId]/sessions/[gameId]/edit">) {
  return (
    <div className="flex flex-col gap-6">
      <PageTitle title="Edit session" />
      <Suspense fallback={<PageSkeleton />}>
        <EditSession params={params} />
      </Suspense>
    </div>
  );
}
