import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { and, eq } from "drizzle-orm";
import { resolveSeason, SeasonPicker } from "@/components/season-picker";
import { PageSkeleton } from "@/components/skeletons";
import { TrendChart, type TrendPoint } from "@/components/trend-chart";
import { Avatar, Badge, Card, EmptyState, Money, SectionTitle, Stat } from "@/components/ui";
import { db } from "@/db";
import { leaguePlayer, user } from "@/db/schema";
import { getLeaderboard } from "@/lib/data/leaderboard";
import { getLeagueContext, isUuid } from "@/lib/data/leagues";
import { getPlayerStats, type PlayerNight } from "@/lib/data/stats";
import { formatDate } from "@/lib/dates";
import { formatMoney, fractionDigits } from "@/lib/money";
import { ordinal } from "@/lib/scoring";

export const metadata: Metadata = { title: "Player stats" };

/** Running totals, starting from a zero baseline so one night still draws a line. */
function trend(nights: PlayerNight[], pick: (night: PlayerNight) => number, divisor: number): TrendPoint[] {
  let total = 0;
  return [
    { label: "Start", total: 0, change: 0 },
    ...nights.map((night) => {
      total += pick(night);
      return {
        label: formatDate(night.playedOn, { year: false }),
        total: total / divisor,
        change: pick(night) / divisor,
      };
    }),
  ];
}

function streakHint(streak: number, isTournament: boolean): string {
  const count = Math.abs(streak);
  const unit = isTournament ? "session" : "night";
  if (streak > 0) {
    return isTournament
      ? `win${count === 1 ? "" : "s"} in a row`
      : `winning night${count === 1 ? "" : "s"} in a row`;
  }
  return `${unit}${count === 1 ? "" : "s"} since a win`;
}

function currencySymbol(currency: string): string {
  return (
    new Intl.NumberFormat("en", { style: "currency", currency, currencyDisplay: "narrowSymbol" })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value ?? ""
  );
}

async function PlayerStats({
  params,
  searchParams,
}: PageProps<"/leagues/[leagueId]/players/[playerId]">) {
  const { leagueId, playerId } = await params;
  const ctx = await getLeagueContext(leagueId);
  if (!isUuid(playerId)) notFound();

  const [found] = await db
    .select({ player: leaguePlayer, image: user.image })
    .from(leaguePlayer)
    .leftJoin(user, eq(leaguePlayer.userId, user.id))
    .where(and(eq(leaguePlayer.id, playerId), eq(leaguePlayer.leagueId, leagueId)));
  if (!found) notFound();
  const { player, image } = found;

  const selected = resolveSeason(ctx, (await searchParams).season);
  const { format, currency } = ctx.league;
  const isTournament = format === "tournament";

  const [stats, standings] = await Promise.all([
    getPlayerStats({ leagueId, playerId, format, seasonId: selected.season?.id }),
    getLeaderboard({ leagueId, format, seasonId: selected.season?.id }),
  ]);
  const rank = standings.find((row) => row.playerId === playerId)?.rank;
  const hasMoney = !isTournament || stats.nights.some((n) => n.net !== 0);
  const divisor = 10 ** fractionDigits(currency);
  const base = `/leagues/${leagueId}`;

  return (
    <div className="rise flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Avatar name={player.displayName} seed={player.id} image={image} size={64} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-display text-[24px] leading-tight">{player.displayName}</h2>
            {player.role === "guest" ? <Badge>Guest</Badge> : null}
            {player.role === "admin" ? <Badge tone="gold">Admin</Badge> : null}
            {player.status !== "active" && player.role !== "guest" ? <Badge>Former member</Badge> : null}
          </div>
          <p className="mt-0.5 text-sm text-muted">
            {rank
              ? `${ordinal(rank)} of ${standings.length} · ${selected.season?.name ?? "all time"}`
              : `No results · ${selected.season?.name ?? "all time"}`}
          </p>
        </div>
      </div>

      <SeasonPicker ctx={ctx} selected={selected} basePath={`${base}/players/${playerId}`} />

      {stats.games === 0 ? (
        <EmptyState title="No sessions in this period">
          Stats appear after {player.displayName} plays a session that counts.
        </EmptyState>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {isTournament ? (
              <Stat label="Points" hint={`${(stats.points / stats.games).toFixed(1)} per session`}>
                {stats.points}
              </Stat>
            ) : (
              <Stat
                label="Net result"
                hint={`${formatMoney(stats.averageNet, currency, { signed: true })} per session`}
              >
                <Money amount={stats.net} currency={currency} />
              </Stat>
            )}
            <Stat label="Sessions">{stats.games}</Stat>
            <Stat
              label={isTournament ? "Wins" : "Winning nights"}
              hint={`${Math.round(stats.winRate * 100)}% of sessions`}
            >
              {stats.wins}
            </Stat>
            {isTournament ? (
              <Stat
                label="Average finish"
                hint={`${stats.podiums} top-three finish${stats.podiums === 1 ? "" : "es"}`}
              >
                {stats.averagePosition?.toFixed(1) ?? "–"}
              </Stat>
            ) : null}
            {isTournament && hasMoney ? (
              <Stat label="Net result">
                <Money amount={stats.net} currency={currency} />
              </Stat>
            ) : null}
            {!isTournament && stats.best ? (
              <Stat label="Best night" hint={formatDate(stats.best.playedOn)}>
                <Money amount={stats.best.net} currency={currency} />
              </Stat>
            ) : null}
            {!isTournament && stats.worst ? (
              <Stat label="Worst night" hint={formatDate(stats.worst.playedOn)}>
                <Money amount={stats.worst.net} currency={currency} />
              </Stat>
            ) : null}
            <Stat
              label="Current streak"
              hint={streakHint(stats.streak, isTournament)}
            >
              {Math.abs(stats.streak)}
            </Stat>
          </div>

          {hasMoney ? (
            <section className="flex flex-col gap-3">
              <SectionTitle>Net profit over time</SectionTitle>
              <Card className="px-2 pb-2 pt-4 sm:px-4">
                <TrendChart
                  points={trend(stats.nights, (n) => n.net, divisor)}
                  unitLabel="Net"
                  prefix={currencySymbol(currency)}
                />
              </Card>
            </section>
          ) : null}

          {isTournament ? (
            <section className="flex flex-col gap-3">
              <SectionTitle>Points over time</SectionTitle>
              <Card className="px-2 pb-2 pt-4 sm:px-4">
                <TrendChart points={trend(stats.nights, (n) => n.points, 1)} unitLabel="Points" />
              </Card>
            </section>
          ) : null}

          <section className="flex flex-col gap-3">
            <SectionTitle>Session by session</SectionTitle>
            <Card className="overflow-hidden">
              <ol>
                {[...stats.nights].reverse().map((night) => (
                  <li key={night.gameId} className="border-b border-line last:border-b-0">
                    <Link
                      href={`${base}/sessions/${night.gameId}`}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-raised"
                    >
                      <span className="flex-1 font-medium">{formatDate(night.playedOn)}</span>
                      {isTournament ? (
                        <span className="tabular text-sm text-muted">
                          {night.position} of {night.fieldSize}
                        </span>
                      ) : (
                        <span className="tabular text-sm text-muted">{night.fieldSize} players</span>
                      )}
                      {hasMoney ? (
                        <span className="w-24 text-right">
                          <Money amount={night.net} currency={currency} />
                        </span>
                      ) : null}
                      {isTournament ? (
                        <span className="tabular w-14 text-right font-semibold">{night.points} pt{night.points === 1 ? "" : "s"}</span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ol>
            </Card>
          </section>
        </>
      )}
    </div>
  );
}

export default function PlayerPage(props: PageProps<"/leagues/[leagueId]/players/[playerId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PlayerStats {...props} />
    </Suspense>
  );
}
