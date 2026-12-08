import Link from "next/link";
import { Suspense } from "react";
import { CopyButton, ShareInviteButton } from "@/components/copy-button";
import { GameList } from "@/components/game-list";
import { Leaderboard } from "@/components/leaderboard";
import { resolveSeason, SeasonPicker, type SeasonSelection } from "@/components/season-picker";
import { PageSkeleton } from "@/components/skeletons";
import { Avatar, AvatarStack, Card, EmptyState, LinkButton, SectionTitle } from "@/components/ui";
import type { LeagueFormat } from "@/db/schema";
import { listGames } from "@/lib/data/games";
import {
  getLeaderboard,
  getRankMovement,
  getReigningChampion,
  type LeaderboardRow,
} from "@/lib/data/leaderboard";
import { getLeagueContext, listPlayers, type LeagueContext } from "@/lib/data/leagues";
import { daysBetween, formatDate, seasonPhase } from "@/lib/dates";
import { displayInviteCode } from "@/lib/invite";
import { formatMoney } from "@/lib/money";
import { getOrigin } from "@/lib/origin";
import { ordinal } from "@/lib/scoring";

/** The period being shown: how far along it is and who is playing. */
function SeasonCard({
  ctx,
  selected,
  people,
}: {
  ctx: LeagueContext;
  selected: SeasonSelection;
  people: { id: string; name: string; image: string | null }[];
}) {
  const season = selected.season;
  let status = "Every session since the league began";
  let progress: number | null = null;

  if (season) {
    const phase = seasonPhase(season, ctx.today);
    const total = daysBetween(season.startsOn, season.endsOn) + 1;
    if (phase === "upcoming") {
      status = `Starts ${formatDate(season.startsOn)}`;
      progress = 0;
    } else if (phase === "ended") {
      status = `Ended ${formatDate(season.endsOn)}`;
      progress = 1;
    } else {
      const left = daysBetween(ctx.today, season.endsOn);
      status = left === 0 ? "Final day" : `${left} day${left === 1 ? "" : "s"} left`;
      progress = Math.min(1, Math.max(0.02, (total - left) / total));
    }
  }

  return (
    <Card className="flex flex-col gap-3.5 px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate font-display text-[21px] leading-snug">
            {season ? season.name : "All time"}
          </p>
          <p className="tabular truncate text-[14px] text-muted">{status}</p>
        </div>
        <Link
          href={`/leagues/${ctx.league.id}/members`}
          className="flex shrink-0 items-center gap-2 rounded-full text-[13px] text-muted hover:text-text"
          aria-label={`${people.length} player${people.length === 1 ? "" : "s"}, see members`}
        >
          <AvatarStack people={people} max={4} size={30} />
        </Link>
      </div>
      {season && progress !== null ? (
        <div className="flex flex-col gap-1.5">
          <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
            <div
              className="h-full rounded-full bg-gradient-to-r from-felt-bright to-gold"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <div className="tabular flex justify-between text-[12px] text-faint">
            <span>{formatDate(season.startsOn)}</span>
            <span>{formatDate(season.endsOn)}</span>
          </div>
        </div>
      ) : null}
    </Card>
  );
}

/** One line about where the signed-in player stands. */
function YourStanding({
  rows,
  ctx,
  format,
  ended,
}: {
  rows: LeaderboardRow[];
  ctx: LeagueContext;
  format: LeagueFormat;
  ended: boolean;
}) {
  const index = rows.findIndex((row) => row.playerId === ctx.me.id);
  const value = (row: LeaderboardRow) => (format === "tournament" ? row.points : row.net);
  const gap = (amount: number) =>
    format === "tournament"
      ? `${amount} point${amount === 1 ? "" : "s"}`
      : formatMoney(amount, ctx.league.currency, { signed: false });

  let headline: string;
  let detail: string;
  if (index === -1) {
    headline = ended ? "You sat this one out" : "You are not on the board yet";
    detail = ended ? "No results under your name in this period." : "Play a session to get on it.";
  } else {
    const me = rows[index];
    const tiedAbove = index > 0 && rows[index - 1].rank === me.rank;
    headline =
      me.rank === 1
        ? ended
          ? "You won it"
          : "You are in the lead"
        : `You ${ended ? "finished" : "are"} ${ordinal(me.rank)} of ${rows.length}`;
    if (me.rank === 1) {
      const chaser = rows.find((row) => row.rank > 1);
      detail = chaser
        ? `${gap(value(me) - value(chaser))} ahead of ${chaser.name}`
        : rows.length > 1
          ? "Level at the top"
          : "Nobody else on the board yet";
    } else if (tiedAbove) {
      detail = `Level with ${rows[index - 1].name}`;
    } else {
      const above = rows[index - 1];
      detail = `${gap(value(above) - value(me))} behind ${above.name}`;
    }
  }

  return (
    <div className="flex items-center gap-3 rounded-card border border-line bg-raised/60 px-4 py-3">
      <Avatar name={ctx.me.displayName} seed={ctx.me.id} image={ctx.user.image} size={36} />
      <div className="min-w-0">
        <p className="truncate font-medium">{headline}</p>
        <p className="tabular truncate text-[14px] text-muted">{detail}</p>
      </div>
    </div>
  );
}

async function Standings({ params, searchParams }: PageProps<"/leagues/[leagueId]">) {
  const { leagueId } = await params;
  const query = await searchParams;
  const ctx = await getLeagueContext(leagueId);
  const selected = resolveSeason(ctx, query.season);
  const { league } = ctx;
  const scope = { leagueId, format: league.format, seasonId: selected.season?.id };

  const [rows, games, origin, players, champion] = await Promise.all([
    getLeaderboard(scope),
    listGames({ leagueId, seasonId: selected.season?.id, limit: 3 }),
    getOrigin(),
    listPlayers(leagueId),
    getReigningChampion({
      leagueId,
      format: league.format,
      seasons: ctx.seasons,
      today: ctx.today,
    }),
  ]);
  const movement = rows.length > 1 ? await getRankMovement(scope, rows) : null;

  const inviteUrl = `${origin}/join/${league.inviteCode}`;
  const phase = selected.season ? seasonPhase(selected.season, ctx.today) : null;
  const canLog = league.sessionPolicy === "members" || ctx.isAdmin;
  const people = players
    .filter((player) => player.status === "active" && player.role !== "guest")
    .map((player) => ({ id: player.id, name: player.displayName, image: player.image }))
    // Faces first, and the viewer's own first among those.
    .sort(
      (a, b) =>
        Number(Boolean(b.image)) - Number(Boolean(a.image)) ||
        Number(b.id === ctx.me.id) - Number(a.id === ctx.me.id),
    );

  return (
    <div className="rise flex flex-col gap-6">
      {query.welcome ? (
        <Card className="flex flex-col gap-3 border-gold/40 bg-gold/[0.06] p-5">
          <p className="font-display text-[21px]">Your league is ready</p>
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
          {ctx.isAdmin && !league.image ? (
            <p className="text-[14px] text-muted">
              Make it yours:{" "}
              <Link href={`/leagues/${leagueId}/settings`} className="text-gold hover:text-gold-bright">
                add a league picture
              </Link>
              .
            </p>
          ) : null}
        </Card>
      ) : null}

      <div className="flex flex-col gap-3">
        <SeasonCard ctx={ctx} selected={selected} people={people} />
        <SeasonPicker ctx={ctx} selected={selected} basePath={`/leagues/${leagueId}`} />
      </div>

      <section className="flex flex-col gap-3">
        <SectionTitle>
          {selected.season
            ? phase === "ended"
              ? "Final standings"
              : "Standings"
            : "All-time standings"}
        </SectionTitle>
        {rows.length > 0 ? (
          <>
            <YourStanding rows={rows} ctx={ctx} format={league.format} ended={phase === "ended"} />
            <Leaderboard
              rows={rows}
              format={league.format}
              currency={league.currency}
              leagueId={leagueId}
              seasonParam={selected.param}
              highlightPlayerId={ctx.me.id}
              movement={phase === "ended" ? null : movement}
              champion={champion}
            />
          </>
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
                className="text-sm font-medium text-gold hover:text-gold-bright"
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
