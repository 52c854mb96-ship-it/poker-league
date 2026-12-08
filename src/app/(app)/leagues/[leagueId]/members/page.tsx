import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CopyButton, ShareInviteButton } from "@/components/copy-button";
import {
  GuestTools,
  LeaveLeagueButton,
  RemoveMemberButton,
  RoleButton,
} from "@/components/member-actions";
import { ListSkeleton } from "@/components/skeletons";
import { Avatar, Badge, Card, SectionTitle } from "@/components/ui";
import { getLeagueContext, listPlayers } from "@/lib/data/leagues";
import { displayInviteCode } from "@/lib/invite";
import { getOrigin } from "@/lib/origin";

export const metadata: Metadata = { title: "Members" };

async function Members({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  const ctx = await getLeagueContext(leagueId);
  const [players, origin] = await Promise.all([listPlayers(leagueId), getOrigin()]);

  const members = players.filter((p) => p.status === "active" && p.userId);
  const guests = players.filter((p) => p.status === "active" && p.role === "guest");
  const inviteUrl = `${origin}/join/${ctx.league.inviteCode}`;
  const memberOptions = members.map((m) => ({ id: m.id, name: m.displayName }));

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <SectionTitle>Invite friends</SectionTitle>
        <Card className="flex flex-col gap-3 p-5">
          <p className="text-[15px] leading-snug text-muted">
            Anyone with this link or code can join the league.
          </p>
          <p className="tabular break-all rounded-xl border border-line-strong bg-ink/60 px-3.5 py-2.5 text-sm">
            {inviteUrl}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <ShareInviteButton url={inviteUrl} leagueName={ctx.league.name} />
            <CopyButton value={inviteUrl} label="Copy link" />
            <CopyButton value={ctx.league.inviteCode} label={`Code ${displayInviteCode(ctx.league.inviteCode)}`} />
          </div>
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>
          {members.length} member{members.length === 1 ? "" : "s"}
        </SectionTitle>
        <Card className="overflow-hidden">
          <ul>
            {members.map((member) => (
              <li
                key={member.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-3 last:border-b-0"
              >
                <Link
                  href={`/leagues/${leagueId}/players/${member.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3 hover:text-gold-bright"
                >
                  <Avatar name={member.displayName} seed={member.id} image={member.image} size={36} />
                  <span className="truncate font-medium">{member.displayName}</span>
                  {member.id === ctx.me.id ? <span className="text-sm text-faint">you</span> : null}
                  {member.role === "admin" ? <Badge tone="gold">Admin</Badge> : null}
                </Link>
                {ctx.isAdmin && member.id !== ctx.me.id ? (
                  <div className="flex">
                    <RoleButton
                      leagueId={leagueId}
                      playerId={member.id}
                      name={member.displayName}
                      makeAdmin={member.role !== "admin"}
                    />
                    <RemoveMemberButton
                      leagueId={leagueId}
                      playerId={member.id}
                      name={member.displayName}
                      isGuest={false}
                    />
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {guests.length > 0 ? (
        <section className="flex flex-col gap-3">
          <SectionTitle>Guests</SectionTitle>
          <p className="-mt-1 text-sm leading-snug text-muted">
            Guests were added to a scoresheet by name and have no account.
            {ctx.isAdmin ? " If one signs up and joins, link them to move their results across." : ""}
          </p>
          <Card className="overflow-hidden">
            <ul>
              {guests.map((guest) => (
                <li
                  key={guest.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-4 py-3 last:border-b-0"
                >
                  <Link
                    href={`/leagues/${leagueId}/players/${guest.id}`}
                    className="flex min-w-0 flex-1 items-center gap-3 hover:text-gold-bright"
                  >
                    <Avatar name={guest.displayName} seed={guest.id} size={36} />
                    <span className="truncate font-medium">{guest.displayName}</span>
                  </Link>
                  {ctx.isAdmin ? (
                    <>
                      <RemoveMemberButton
                        leagueId={leagueId}
                        playerId={guest.id}
                        name={guest.displayName}
                        isGuest
                      />
                      <GuestTools
                        leagueId={leagueId}
                        guestId={guest.id}
                        guestName={guest.displayName}
                        members={memberOptions}
                      />
                    </>
                  ) : null}
                </li>
              ))}
            </ul>
          </Card>
        </section>
      ) : null}

      <section className="flex flex-col items-start gap-3 border-t border-line pt-6">
        <LeaveLeagueButton leagueId={leagueId} isLastMember={members.length === 1} />
      </section>
    </div>
  );
}

export default function MembersPage({ params }: PageProps<"/leagues/[leagueId]/members">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <Members params={params} />
    </Suspense>
  );
}
