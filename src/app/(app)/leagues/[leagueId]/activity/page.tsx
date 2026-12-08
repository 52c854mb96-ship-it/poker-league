import type { Metadata } from "next";
import { Suspense } from "react";
import { ActivityFeed } from "@/components/activity-feed";
import { ListSkeleton } from "@/components/skeletons";
import { EmptyState, LinkButton } from "@/components/ui";
import { listActivity } from "@/lib/data/activity";
import { getLeagueContext } from "@/lib/data/leagues";

export const metadata: Metadata = { title: "Activity" };

const PAGE = 30;

async function Activity({ params, searchParams }: PageProps<"/leagues/[leagueId]/activity">) {
  const { leagueId } = await params;
  const ctx = await getLeagueContext(leagueId);
  const requested = Number((await searchParams).show);
  const limit = Number.isInteger(requested) ? Math.min(Math.max(requested, PAGE), 300) : PAGE;
  const entries = await listActivity(leagueId, limit + 1);
  const hasMore = entries.length > limit;

  if (entries.length === 0) {
    return <EmptyState title="Nothing has happened yet" />;
  }

  return (
    <div className="flex flex-col gap-4">
      <ActivityFeed
        entries={entries.slice(0, limit)}
        leagueId={leagueId}
        format={ctx.league.format}
        currency={ctx.league.currency}
      />
      {hasMore ? (
        <LinkButton
          href={`/leagues/${leagueId}/activity?show=${limit + PAGE}`}
          variant="secondary"
          scroll={false}
          className="self-center"
        >
          Show older activity
        </LinkButton>
      ) : null}
    </div>
  );
}

export default function ActivityPage(props: PageProps<"/leagues/[leagueId]/activity">) {
  return (
    <Suspense fallback={<ListSkeleton rows={8} />}>
      <Activity {...props} />
    </Suspense>
  );
}
