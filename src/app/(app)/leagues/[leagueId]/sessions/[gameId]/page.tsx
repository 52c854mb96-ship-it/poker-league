import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteGameButton, FinaliseGameButton } from "@/components/game-actions";
import { OwnLineForm } from "@/components/own-line-form";
import { PageSkeleton } from "@/components/skeletons";
import { Avatar, Badge, Card, FormMessage, LinkButton, Money } from "@/components/ui";
import { cn } from "@/lib/cn";
import { getGame } from "@/lib/data/games";
import { getLeagueContext, isUuid, seasonForDate } from "@/lib/data/leagues";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { tableImbalance } from "@/lib/scoring";

export const metadata: Metadata = { title: "Session" };

async function Session({
  params,
}: {
  params: Promise<{ leagueId: string; gameId: string }>;
}) {
  const { leagueId, gameId } = await params;
  const ctx = await getLeagueContext(leagueId);
  if (!isUuid(gameId)) notFound();
  const game = await getGame(leagueId, gameId);
  if (!game) notFound();

  const { league } = ctx;
  const isTournament = league.format === "tournament";
  const tracksMoney = !isTournament || Boolean(game.buyIn);
  const season = seasonForDate(ctx.seasons, game.playedOn);
  const seasonLocked = Boolean(season && season.endsOn < ctx.today && !ctx.isAdmin);
  const canEdit = (ctx.isAdmin || game.createdByPlayerId === ctx.me.id) && !seasonLocked;
  const mine = game.lines.find((line) => line.playerId === ctx.me.id) ?? null;
  const imbalance = tableImbalance(game.lines);
  const base = `/leagues/${leagueId}`;

  // The night's headline: the tournament winner, or the biggest cash result.
  const star =
    game.status === "final" && game.lines.length > 1
      ? isTournament
        ? (game.lines.find((line) => line.position === 1) ?? null)
        : game.lines.reduce<(typeof game.lines)[number] | null>(
            (best, line) => (line.net > 0 && (!best || line.net > best.net) ? line : best),
            null,
          )
      : null;

  return (
    <div className="rise flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-[23px] leading-tight">{formatDate(game.playedOn)}</h2>
            {game.status === "open" ? <Badge tone="gold">Open sheet</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-muted">
            {[
              game.note,
              season?.name,
              game.createdByName ? `logged by ${game.createdByName}` : null,
              isTournament && game.buyIn
                ? `${formatMoney(game.buyIn, league.currency)} buy-in`
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        {canEdit ? (
          <div className="flex flex-wrap gap-2">
            {game.status === "open" ? (
              <FinaliseGameButton leagueId={leagueId} gameId={game.id} />
            ) : null}
            <LinkButton href={`${base}/sessions/${game.id}/edit`} variant="secondary" size="sm">
              Edit
            </LinkButton>
            <DeleteGameButton leagueId={leagueId} gameId={game.id} />
          </div>
        ) : null}
      </div>

      {game.status === "open" ? (
        <FormMessage tone="info">
          This sheet is open: members can add their own line. It counts on the
          leaderboard once {canEdit ? "you finalise it" : "its creator or an admin finalises it"}.
        </FormMessage>
      ) : null}

      {star ? (
        <div className="leader-row flex items-center gap-3.5 rounded-card border border-gold/30 px-4 py-3.5">
          <Avatar
            name={star.name}
            seed={star.playerId}
            image={star.image}
            size={46}
            className="ring-2 ring-gold/70"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-gold">
              {isTournament ? "Winner of the night" : "Biggest win of the night"}
            </p>
            <p className="truncate font-display text-[19px] leading-snug">{star.name}</p>
          </div>
          {tracksMoney ? (
            <Money amount={star.net} currency={league.currency} className="text-[19px] font-semibold" />
          ) : (
            <span className="tabular text-[19px] font-semibold text-gold">{star.points} pts</span>
          )}
        </div>
      ) : null}

      {game.lines.length > 0 ? (
        <Card className="overflow-hidden">
          <div className="flex items-center gap-3 border-b border-line px-4 py-2 text-[12px] text-faint">
            {isTournament ? <span className="w-6 text-center">#</span> : null}
            <span className="flex-1">Player</span>
            {tracksMoney ? (
              <>
                <span className="hidden w-20 text-right sm:block">{isTournament ? "Paid" : "Buy-in"}</span>
                <span className="hidden w-20 text-right sm:block">{isTournament ? "Prize" : "Cash-out"}</span>
                <span className="w-24 text-right">Net</span>
              </>
            ) : null}
            {isTournament ? <span className="w-14 text-right">Points</span> : null}
          </div>
          <ol>
            {game.lines.map((line) => (
              <li key={line.id} className="border-b border-line last:border-b-0">
                <Link
                  href={`${base}/players/${line.playerId}`}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 transition-colors hover:bg-raised",
                    isTournament && line.position === 1 && "leader-row",
                  )}
                >
                  {isTournament ? (
                    <span
                      className={cn(
                        "tabular flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                        line.position === 1 ? "btn-primary text-ink" : "text-faint",
                      )}
                    >
                      {line.position ?? "–"}
                    </span>
                  ) : null}
                  <Avatar name={line.name} seed={line.playerId} image={line.image} size={34} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-medium">{line.name}</span>
                      {line.isGuest ? <Badge>Guest</Badge> : null}
                    </span>
                    {tracksMoney ? (
                      <span className="tabular block text-[13px] text-muted sm:hidden">
                        {formatMoney(line.buyIn, league.currency)} in ·{" "}
                        {formatMoney(line.cashOut, league.currency)} out
                        {isTournament && line.rebuys > 0
                          ? ` · ${line.rebuys} rebuy${line.rebuys === 1 ? "" : "s"}`
                          : ""}
                      </span>
                    ) : null}
                  </span>
                  {tracksMoney ? (
                    <>
                      <span className="tabular hidden w-20 text-right text-sm text-muted sm:block">
                        {formatMoney(line.buyIn, league.currency)}
                      </span>
                      <span className="tabular hidden w-20 text-right text-sm text-muted sm:block">
                        {formatMoney(line.cashOut, league.currency)}
                      </span>
                      <span className="w-24 text-right">
                        <Money amount={line.net} currency={league.currency} />
                      </span>
                    </>
                  ) : null}
                  {isTournament ? (
                    <span className="tabular w-14 text-right font-semibold">
                      {game.status === "final" ? line.points : "–"}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ol>
          {tracksMoney && game.lines.length > 1 ? (
            <div className="tabular border-t border-line-strong bg-raised px-4 py-2.5 text-sm">
              {imbalance === 0 ? (
                <span className="text-win">The table balances</span>
              ) : (
                <span className="text-gold-bright">
                  Off by {formatMoney(Math.abs(imbalance), league.currency)}:{" "}
                  {imbalance > 0 ? "more paid out than put in" : "money left on the table"}
                </span>
              )}
            </div>
          ) : null}
        </Card>
      ) : (
        <Card className="border-dashed px-5 py-8 text-center text-[15px] text-muted">
          Nobody has added a line yet.
        </Card>
      )}

      {game.status === "open" ? (
        <OwnLineForm
          key={mine ? `${mine.id}-${mine.net}-${mine.position}` : "new"}
          leagueId={leagueId}
          gameId={game.id}
          format={league.format}
          currency={league.currency}
          tracksMoney={tracksMoney}
          mine={mine}
        />
      ) : null}

      <Link href={`${base}/sessions`} className="self-start text-sm text-muted hover:text-text">
        All sessions
      </Link>
    </div>
  );
}

export default function SessionPage({
  params,
}: PageProps<"/leagues/[leagueId]/sessions/[gameId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Session params={params} />
    </Suspense>
  );
}
