import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { JoinForm } from "@/components/join-form";
import { ListSkeleton } from "@/components/skeletons";
import { Badge, Card, LinkButton, PageTitle, SectionTitle } from "@/components/ui";
import { listMyLeagues } from "@/lib/data/leagues";
import { formatDate } from "@/lib/dates";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Your leagues" };

async function LeagueList() {
  const user = await requireUser("/leagues");
  const leagues = await listMyLeagues(user.id);

  if (leagues.length === 0) {
    return (
      <Card className="flex flex-col gap-5 p-6">
        <div>
          <p className="text-lg font-semibold">Welcome, {user.name}</p>
          <p className="mt-1 text-[15px] leading-snug text-muted">
            You are not in a league yet. Start one for your group, or join with
            the code a friend sent you.
          </p>
        </div>
        <LinkButton href="/leagues/new">Create a league</LinkButton>
        <div className="flex items-center gap-3 text-[13px] uppercase tracking-wider text-faint">
          <span className="h-px flex-1 bg-line" />
          or
          <span className="h-px flex-1 bg-line" />
        </div>
        <JoinForm />
      </Card>
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-2.5">
        {leagues.map((league) => (
          <li key={league.id}>
            <Link
              href={`/leagues/${league.id}`}
              className="group flex items-center gap-4 rounded-card border border-line bg-surface px-5 py-4 transition-colors hover:border-line-strong hover:bg-raised"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-[17px] font-semibold">{league.name}</span>
                  <Badge tone={league.format === "cash" ? "felt" : "gold"}>
                    {league.format === "cash" ? "Cash" : "Tournament"}
                  </Badge>
                </div>
                <p className="tabular mt-1 text-sm text-muted">
                  {league.members} member{league.members === 1 ? "" : "s"} · {league.games}{" "}
                  session{league.games === 1 ? "" : "s"}
                  {league.lastPlayedOn
                    ? ` · last played ${formatDate(league.lastPlayedOn, { year: false })}`
                    : ""}
                </p>
              </div>
              <ChevronRight className="size-5 shrink-0 text-faint group-hover:text-text" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-10 flex flex-col gap-3">
        <SectionTitle>Join another league</SectionTitle>
        <Card className="p-5">
          <JoinForm />
        </Card>
      </section>
    </>
  );
}

export default function LeaguesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageTitle
        title="Your leagues"
        action={
          <LinkButton href="/leagues/new" size="sm">
            New league
          </LinkButton>
        }
      />
      <Suspense fallback={<ListSkeleton rows={3} />}>
        <LeagueList />
      </Suspense>
    </div>
  );
}
