import Link from "next/link";
import { Suspense } from "react";
import { CopyButton, ShareInviteButton } from "@/components/copy-button";
import { GameList } from "@/components/game-list";
import { Leaderboard } from "@/components/leaderboard";
import { resolveSeason, SeasonPicker } from "@/components/season-picker";
import { PageSkeleton } from "@/components/skeletons";
import { Card, EmptyState, LinkButton, SectionTitle } from "@/components/ui";
import { listGames } from "@/lib/data/games";
import { getLeaderboard } from "@/lib/data/leaderboard";
import { getLeagueContext } from "@/lib/data/leagues";
import { formatDateRange, seasonPhase } from "@/lib/dates";
import { displayInviteCode } from "@/lib/invite";
import { getOrigin } from "@/lib/origin";

async function Standings({ params, searchParams }: PageProps<"/leagues/[leagueId]">) {
  const { leagueId } = await params;
  const query = await searchParams;
  const ctx = await getLeagueContext(leagueId);
  const selected = resolveSeason(ctx, query.season);
  const { league } = ctx;

  const [rows, games, origin] = await Promise.all([
    getLeaderboard({ leagueId, format: league.format, seasonId: selected.season?.id }),
    listGames({ leagueId, seasonId: selected.season?.id, limit: 3 }),
    getOrigin(),
  ]);
  const inviteUrl = `${origin}/join/${league.inviteCode}`;
  const phase = selected.season ? seasonPhase(selected.season, ctx.today) : null;
  const canLog = league.sessionPolicy === "members" || ctx.isAdmin;

  return (
    <div className="flex flex-col gap-6">
      {query.welcome ? (
        <Card className="flex flex-col gap-3 border-gold/40 bg-gold/[0.06] p-5">
          <p className="text-lg font-semibold">Your league is ready</p>
          <p className="text-[15px] leading-snug text-muted">
            Send this link to your friends. Anyone who opens it can join{" "}
            <span className="text-text">{league.name}</span>.
          </p>
          <p className="tabular break-all rounded-xl border border-line-strong bg-ink/60 px-3.5 py-2.5 text-sm">
            {inviteUrl}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <ShareInviteButton url={inviteUrl} leagueName={league.name} />
            <CopyButton value={inviteUrl} label="Copy link" />
            <span className="tabular text-sm text-muted">
              Code: <span className="font-semibold text-text">{displayInviteCode(league.inviteCode)}</span>
            </span>
          </div>
        </Card>
      ) : null}

      <SeasonPicker ctx={ctx} selected={selected} basePath={`/leagues/${leagueId}`} />

      <section className="flex flex-col gap-3">
        <SectionTitle>
          {selected.season
            ? `${phase === "ended" ? "Final standings" : "Standings"} · ${formatDateRange(selected.season.startsOn, selected.season.endsOn)}`
            : "All-time standings"}
        </SectionTitle>
        {rows.length > 0 ? (
          <Leaderboard
            rows={rows}
            format={league.format}
            currency={league.currency}
            leagueId={leagueId}
            seasonParam={selected.param}
            highlightPlayerId={ctx.me.id}
          />
        ) : (
          <EmptyState
            title={phase === "upcoming" ? "This season has not started" : "No results yet"}
            action={
              canLog && phase !== "upcoming" ? (
                <LinkButton href={`/leagues/${leagueId}/sessions/new`}>Log the first session</LinkButton>
              ) : undefined
            }
          >
            {phase === "upcoming"
              ? "Standings appear once the first session of the season is logged."
              : "Log a game night and the leaderboard fills in by itself."}
          </EmptyState>
        )}
      </section>

      {games.length > 0 ? (
        <section className="flex flex-col gap-3">
          <SectionTitle
            action={
              <Link
                href={`/leagues/${leagueId}/sessions?season=${selected.param}`}
                className="text-sm text-gold hover:text-gold-bright"
              >
                See all
              </Link>
            }
          >
            Latest sessions
          </SectionTitle>
          <GameList games={games} leagueId={leagueId} format={league.format} currency={league.currency} />
        </section>
      ) : null}
    </div>
  );
}

export default function LeaguePage(props: PageProps<"/leagues/[leagueId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Standings {...props} />
    </Suspense>
  );
}
