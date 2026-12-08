"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
import { leaveLeague } from "@/actions/leagues";
import {
  linkGuestToMember,
  removeMember,
  renameGuest,
  setMemberRole,
} from "@/actions/members";
import { ConfirmButton } from "./confirm-button";
import { SubmitButton } from "./submit-button";
import { Button, FormMessage, Input, Select } from "./ui";

export function RoleButton({
  leagueId,
  playerId,
  name,
  makeAdmin,
}: {
  leagueId: string;
  playerId: string;
  name: string;
  makeAdmin: boolean;
}) {
  return (
    <ConfirmButton
      label={makeAdmin ? "Make admin" : "Remove admin"}
      variant="ghost"
      title={makeAdmin ? `Make ${name} an admin?` : `Remove ${name} as admin?`}
      description={
        makeAdmin
          ? "Admins can edit any session, manage members and seasons, and change league settings."
          : "They stay in the league as a regular member."
      }
      confirmLabel={makeAdmin ? "Make admin" : "Remove admin"}
      action={() => setMemberRole(leagueId, playerId, makeAdmin ? "admin" : "member")}
    />
  );
}

export function RemoveMemberButton({
  leagueId,
  playerId,
  name,
  isGuest,
}: {
  leagueId: string;
  playerId: string;
  name: string;
  isGuest: boolean;
}) {
  return (
    <ConfirmButton
      label="Remove"
      variant="ghost"
      destructive
      title={`Remove ${name}?`}
      description={
        isGuest
          ? "Results they already have stay on the leaderboard. They will no longer be offered when logging sessions."
          : "They lose access to the league. Their past results stay on the leaderboard. To stop them rejoining, replace the invite code afterwards."
      }
      confirmLabel="Remove"
      action={() => removeMember(leagueId, playerId)}
    />
  );
}

export function LeaveLeagueButton({
  leagueId,
  isLastMember,
}: {
  leagueId: string;
  isLastMember: boolean;
}) {
  return (
    <ConfirmButton
      label="Leave league"
      variant="danger"
      size="md"
      destructive
      title={isLastMember ? "Leave and delete this league?" : "Leave this league?"}
      description={
        isLastMember
          ? "You are the only member, so the league and all its sessions will be deleted. This cannot be undone."
          : "Your past results stay on the leaderboard. You can rejoin later with the invite code and pick up where you left off."
      }
      confirmLabel={isLastMember ? "Leave and delete" : "Leave league"}
      action={() => leaveLeague(leagueId)}
      redirectTo="/leagues"
    />
  );
}

/** Admin tools for one guest: rename, or hand their history to a member. */
export function GuestTools({
  leagueId,
  guestId,
  guestName,
  members,
}: {
  leagueId: string;
  guestId: string;
  guestName: string;
  members: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [memberId, setMemberId] = useState("");
  const [linkError, setLinkError] = useState("");
  const [linking, startLinking] = useTransition();
  const [renameState, renameAction] = useActionState(
    async (previous: Awaited<ReturnType<typeof renameGuest>> | null, formData: FormData) => {
      const result = await renameGuest(previous, formData);
      if (result.ok) setOpen(false);
      return result;
    },
    null,
  );

  function link() {
    if (!memberId) return;
    setLinkError("");
    startLinking(async () => {
      const result = await linkGuestToMember(leagueId, guestId, memberId);
      if (!result.ok) setLinkError(result.error);
      else router.refresh();
    });
  }

  if (!open) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        Manage
      </Button>
    );
  }

  return (
    <div className="flex w-full basis-full flex-col gap-4 rounded-xl border border-line-strong bg-ink/40 p-3.5">
      <form action={renameAction} className="flex flex-col gap-2">
        <label htmlFor={`rename-${guestId}`} className="text-[13px] font-medium text-muted">
          Rename guest
        </label>
        <div className="flex gap-2">
          <input type="hidden" name="leagueId" value={leagueId} />
          <input type="hidden" name="playerId" value={guestId} />
          <Input id={`rename-${guestId}`} name="name" defaultValue={guestName} maxLength={40} required />
          <SubmitButton variant="secondary" pendingLabel="Saving…">
            Save
          </SubmitButton>
        </div>
        {renameState && !renameState.ok ? <FormMessage>{renameState.error}</FormMessage> : null}
      </form>

      {members.length > 0 ? (
        <div className="flex flex-col gap-2">
          <label htmlFor={`link-${guestId}`} className="text-[13px] font-medium text-muted">
            This guest has signed up? Move their results to the member
          </label>
          <div className="flex gap-2">
            <Select id={`link-${guestId}`} value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              <option value="">Choose a member</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </Select>
            <Button variant="secondary" onClick={link} disabled={!memberId || linking}>
              {linking ? "Linking…" : "Link"}
            </Button>
          </div>
          <FormMessage>{linkError}</FormMessage>
        </div>
      ) : null}

      <Button variant="ghost" size="sm" className="self-start" onClick={() => setOpen(false)}>
        Close
      </Button>
    </div>
  );
}
