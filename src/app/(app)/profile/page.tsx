import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DeleteAccountForm, NameForm, PasswordForm } from "@/components/profile-forms";
import { PageSkeleton } from "@/components/skeletons";
import { Avatar, Badge, Card, Money, PageTitle, SectionTitle } from "@/components/ui";
import { listMembershipSummaries } from "@/lib/data/stats";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

async function Profile() {
  const user = await requireUser("/profile");
  const memberships = await listMembershipSummaries(user.id);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Avatar name={user.name} seed={user.id} size={56} />
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold tracking-tight">{user.name}</p>
          <p className="truncate text-sm text-muted">{user.email}</p>
        </div>
      </div>

      <section className="flex flex-col gap-3">
        <SectionTitle>Your leagues</SectionTitle>
        {memberships.length === 0 ? (
          <Card className="px-5 py-4 text-[15px] text-muted">You have not played in a league yet.</Card>
        ) : (
          <Card className="overflow-hidden">
            <ul>
              {memberships.map((m) => {
                const row = (
                  <>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-medium">{m.leagueName}</span>
                        {m.status !== "active" ? <Badge>Left</Badge> : null}
                      </span>
                      <span className="tabular block text-[13px] text-muted">
                        {m.games} session{m.games === 1 ? "" : "s"} played
                      </span>
                    </span>
                    {m.format === "tournament" ? (
                      <span className="tabular font-semibold">{m.points} pts</span>
                    ) : (
                      <Money amount={m.net} currency={m.currency} className="font-semibold" />
                    )}
                  </>
                );
                return (
                  <li key={m.playerId} className="border-b border-line last:border-b-0">
                    {m.status === "active" ? (
                      <Link
                        href={`/leagues/${m.leagueId}/players/${m.playerId}?season=all`}
                        className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-raised"
                      >
                        {row}
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3 px-4 py-3">{row}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Account</SectionTitle>
        <Card className="p-5">
          <NameForm name={user.name} />
        </Card>
        <Card className="p-5">
          <PasswordForm />
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Delete account</SectionTitle>
        <Card className="border-loss/30 p-5">
          <DeleteAccountForm />
        </Card>
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <PageTitle title="Profile" />
      <Suspense fallback={<PageSkeleton />}>
        <Profile />
      </Suspense>
    </div>
  );
}
