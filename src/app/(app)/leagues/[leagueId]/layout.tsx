import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, Plus } from "lucide-react";
import { HideWhileLogging, LeagueNav } from "@/components/league-tabs";
import { LeagueEmblem, LinkButton } from "@/components/ui";
import { getLeagueContext } from "@/lib/data/leagues";

async function LeagueHeader({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  const ctx = await getLeagueContext(leagueId);
  const canLog = ctx.league.sessionPolicy === "members" || ctx.isAdmin;
  const kind = ctx.league.format === "cash" ? "Cash game league" : "Tournament league";

  return (
    <header className="flex flex-col gap-4">
      <Link
        href="/leagues"
        className="-ml-1 flex items-center gap-0.5 self-start text-sm text-muted hover:text-text"
      >
        <ChevronLeft className="size-4" aria-hidden />
        All leagues
      </Link>
      <div className="flex items-center gap-3.5">
        <LeagueEmblem name={ctx.league.name} image={ctx.league.image} size={54} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-[26px] leading-tight">{ctx.league.name}</h1>
          <p className="truncate text-[15px] text-muted">{ctx.league.tagline ?? kind}</p>
        </div>
        {canLog ? (
          <HideWhileLogging>
            <LinkButton href={`/leagues/${leagueId}/sessions/new`} className="max-sm:hidden">
              <Plus className="size-4.5" aria-hidden />
              Log a session
            </LinkButton>
          </HideWhileLogging>
        ) : null}
      </div>
      <LeagueNav leagueId={leagueId} isAdmin={ctx.isAdmin} canLog={canLog} />
    </header>
  );
}

function HeaderSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy aria-label="Loading league">
      <div className="skeleton h-5 w-24" />
      <div className="flex items-center gap-3.5">
        <div className="skeleton size-[54px] rounded-2xl" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="skeleton h-7 w-48" />
          <div className="skeleton h-4 w-32" />
        </div>
      </div>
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
