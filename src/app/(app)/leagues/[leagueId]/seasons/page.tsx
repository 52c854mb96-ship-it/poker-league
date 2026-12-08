import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { eq, sql } from "drizzle-orm";
import { SeasonForm } from "@/components/season-form";
import { ListSkeleton } from "@/components/skeletons";
import { Badge, Card, EmptyState } from "@/components/ui";
import { db } from "@/db";
import { game } from "@/db/schema";
import { getLeaderboard } from "@/lib/data/leaderboard";
import { getLeagueContext } from "@/lib/data/leagues";
import { addDays, addMonths, formatDateRange, seasonPhase } from "@/lib/dates";
import { formatMoney } from "@/lib/money";

export const metadata: Metadata = { title: "Seasons" };

async function Seasons({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  const ctx = await getLeagueContext(leagueId);
  const { league } = ctx;

  const counts = await db
    .select({ seasonId: game.seasonId, count: sql<number>`count(*)::int` })
    .from(game)
    .where(eq(game.leagueId, leagueId))
    .groupBy(game.seasonId);
  const gamesBySeason = new Map(counts.map((c) => [c.seasonId, c.count]));

  const champions = new Map(
    await Promise.all(
      ctx.seasons
        .filter((s) => seasonPhase(s, ctx.today) === "ended")
        .map(async (s) => {
          const [first] = await getLeaderboard({ leagueId, format: league.format, seasonId: s.id });
          return [s.id, first ?? null] as const;
        }),
    ),
  );

  // Suggest the next season: the day after the latest one ends, three months long.
  const latestEnd = ctx.seasons.reduce((max, s) => (s.endsOn > max ? s.endsOn : max), "");
  const nextStart = latestEnd && latestEnd >= ctx.today ? addDays(latestEnd, 1) : ctx.today;
  const suggestion = {
    name: `Season ${ctx.seasons.length + 1}`,
    startsOn: nextStart,
    endsOn: addDays(addMonths(nextStart, 3), -1),
  };

  return (
    <div className="flex flex-col gap-4">
      {ctx.isAdmin ? (
        <div className="flex flex-wrap">
          <SeasonForm leagueId={leagueId} season={suggestion} triggerLabel="New season" />
        </div>
      ) : null}

      {ctx.seasons.length === 0 ? (
        <EmptyState title="No seasons yet">
          {ctx.isAdmin
            ? "Create a season so sessions can be logged."
            : "An admin needs to create a season before sessions can be logged."}
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {ctx.seasons.map((s) => {
            const phase = seasonPhase(s, ctx.today);
            const played = gamesBySeason.get(s.id) ?? 0;
            const champion = champions.get(s.id);
            return (
              <li key={s.id}>
                <Card className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-4">
                  <Link href={`/leagues/${leagueId}?season=${s.id}`} className="group min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[17px] font-semibold group-hover:text-gold-bright">{s.name}</span>
                      {phase === "active" ? <Badge tone="felt">Running</Badge> : null}
                      {phase === "upcoming" ? <Badge>Upcoming</Badge> : null}
                      {phase === "ended" ? <Badge tone="gold">Finished</Badge> : null}
                    </span>
                    <span className="tabular mt-1 block text-sm text-muted">
                      {formatDateRange(s.startsOn, s.endsOn)} · {played} session{played === 1 ? "" : "s"}
                    </span>
                    {champion ? (
                      <span className="tabular mt-1 block text-sm text-muted">
                        Champion: <span className="font-medium text-gold">{champion.name}</span>{" "}
                        {league.format === "tournament"
                          ? `(${champion.points} pts)`
                          : `(${formatMoney(champion.net, league.currency, { signed: true })})`}
                      </span>
                    ) : null}
                  </Link>
                  {ctx.isAdmin ? (
                    <SeasonForm
                      leagueId={leagueId}
                      season={{ id: s.id, name: s.name, startsOn: s.startsOn, endsOn: s.endsOn }}
                      triggerLabel="Edit"
                      canDelete={played === 0}
                    />
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function SeasonsPage({ params }: PageProps<"/leagues/[leagueId]/seasons">) {
  return (
    <Suspense fallback={<ListSkeleton rows={3} />}>
      <Seasons params={params} />
    </Suspense>
  );
}
