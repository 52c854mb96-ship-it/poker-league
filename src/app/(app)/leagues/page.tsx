import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight, Plus, Ticket } from "lucide-react";
import { JoinForm } from "@/components/join-form";
import { ListSkeleton } from "@/components/skeletons";
import { Card, FormMessage, LeagueEmblem, LinkButton, PageTitle, SectionTitle } from "@/components/ui";
import { listMyLeagues } from "@/lib/data/leagues";
import { formatDate } from "@/lib/dates";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Your leagues" };

async function LeagueList({ searchParams }: Pick<PageProps<"/leagues">, "searchParams">) {
  const user = await requireUser("/leagues");
  const [leagues, query] = await Promise.all([listMyLeagues(user.id), searchParams]);

  const missing = query.missing ? (
    <FormMessage tone="info">
      That league is not available to this account. It may have been deleted, or
      you may need a fresh invite link from a member.
    </FormMessage>
  ) : null;

  // A new account lands here: the two things it can do, and nothing else.
  if (leagues.length === 0) {
    return (
      <div className="rise mx-auto flex w-full max-w-xl flex-col gap-5 pt-2">
        {missing}
        <div>
          <h1 className="font-display text-[32px] leading-tight">Welcome, {user.name}</h1>
          <p className="mt-2 text-[17px] leading-snug text-muted">
            You are not in a league yet. Start one for your group, or join the
            one a friend invited you to.
          </p>
        </div>

        <Card className="flex flex-col gap-4 border-gold/30 bg-gold/[0.04] p-5">
          <div className="flex items-start gap-3.5">
            <span className="btn-primary flex size-10 shrink-0 items-center justify-center rounded-full text-ink">
              <Plus className="size-5" strokeWidth={2.4} aria-hidden />
            </span>
            <div>
              <h2 className="text-[17px] font-semibold">Start a league</h2>
              <p className="mt-0.5 text-[15px] leading-snug text-muted">
                Name it, pick cash games or tournaments, and get an invite link
                to send to the table. Takes about a minute.
              </p>
            </div>
          </div>
          <LinkButton href="/leagues/new">Create a league</LinkButton>
        </Card>

        <Card className="flex flex-col gap-4 p-5">
          <div className="flex items-start gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line-strong bg-raised text-muted">
              <Ticket className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="text-[17px] font-semibold">Join a league</h2>
              <p className="mt-0.5 text-[15px] leading-snug text-muted">
                Got a code from a friend? Enter it here. If they sent a link,
                just open the link instead.
              </p>
            </div>
          </div>
          <JoinForm />
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageTitle
        title="Your leagues"
        action={
          <LinkButton href="/leagues/new" size="sm">
            <Plus className="size-4" aria-hidden />
            New league
          </LinkButton>
        }
      />
      {missing}
      <ul className="rise-list flex flex-col gap-2.5">
        {leagues.map((league) => (
          <li key={league.id}>
            <Link
              href={`/leagues/${league.id}`}
              className="card group flex items-center gap-4 rounded-card border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-raised active:bg-raised"
            >
              <LeagueEmblem name={league.name} image={league.image} size={52} />
              <div className="min-w-0 flex-1">
                <span className="block truncate font-display text-[19px] leading-snug">
                  {league.name}
                </span>
                {league.tagline ? (
                  <span className="block truncate text-[15px] text-muted">{league.tagline}</span>
                ) : null}
                <p className="tabular mt-0.5 truncate text-[13px] text-faint">
                  {league.format === "cash" ? "Cash games" : "Tournaments"} · {league.members}{" "}
                  player{league.members === 1 ? "" : "s"}
                  {league.lastPlayedOn
                    ? ` · last played ${formatDate(league.lastPlayedOn, { year: false })}`
                    : " · no sessions yet"}
                </p>
              </div>
              <ChevronRight
                className="size-5 shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-text"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-4 flex flex-col gap-3">
        <SectionTitle>Join another league</SectionTitle>
        <Card className="p-5">
          <JoinForm />
        </Card>
      </section>
    </div>
  );
}

export default function LeaguesPage({ searchParams }: PageProps<"/leagues">) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="skeleton h-9 w-44" />
          <ListSkeleton rows={3} />
        </div>
      }
    >
      <LeagueList searchParams={searchParams} />
    </Suspense>
  );
}
