import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, Plus } from "lucide-react";
import { HideWhileLogging, LeagueTabs } from "@/components/league-tabs";
import { Badge, LinkButton } from "@/components/ui";
import { getLeagueContext, type LeagueContext } from "@/lib/data/leagues";
import { daysBetween, formatDate, seasonPhase } from "@/lib/dates";

function seasonLine(ctx: LeagueContext): string {
  const season = ctx.currentSeason;
  if (!season) return "No season yet";
  const phase = seasonPhase(season, ctx.today);
  if (phase === "upcoming") return `${season.name} starts ${formatDate(season.startsOn)}`;
  if (phase === "ended") return `${season.name} ended ${formatDate(season.endsOn)}`;
  const left = daysBetween(ctx.today, season.endsOn);
  if (left === 0) return `${season.name} · final day`;
  return `${season.name} · ${left} day${left === 1 ? "" : "s"} left`;
}

async function LeagueHeader({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  const ctx = await getLeagueContext(leagueId);
  const canLog = ctx.league.sessionPolicy === "members" || ctx.isAdmin;

  return (
    <header className="flex flex-col gap-4">
      <Link
        href="/leagues"
        className="-ml-1 flex items-center gap-0.5 self-start text-sm text-muted hover:text-text"
      >
        <ChevronLeft className="size-4" aria-hidden />
        All leagues
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="truncate text-2xl font-semibold tracking-tight">{ctx.league.name}</h1>
            <Badge tone={ctx.league.format === "cash" ? "felt" : "gold"}>
              {ctx.league.format === "cash" ? "Cash" : "Tournament"}
            </Badge>
          </div>
          <p className="tabular mt-1 text-[15px] text-muted">{seasonLine(ctx)}</p>
        </div>
        {canLog ? (
          <HideWhileLogging>
            <LinkButton href={`/leagues/${leagueId}/sessions/new`} className="max-sm:w-full">
              <Plus className="size-4.5" aria-hidden />
              Log a session
            </LinkButton>
          </HideWhileLogging>
        ) : null}
      </div>
      <LeagueTabs leagueId={leagueId} isAdmin={ctx.isAdmin} />
    </header>
  );
}

function HeaderSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy aria-label="Loading league">
      <div className="skeleton h-5 w-24" />
      <div className="skeleton h-9 w-56" />
      <div className="skeleton h-10" />
    </div>
  );
}

export default function LeagueLayout({
  children,
  params,
}: LayoutProps<"/leagues/[leagueId]">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<HeaderSkeleton />}>
        <LeagueHeader params={params} />
      </Suspense>
      {children}
    </div>
  );
}
