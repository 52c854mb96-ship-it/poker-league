"use client";

import { deleteGame, finaliseGame } from "@/actions/games";
import { ConfirmButton } from "./confirm-button";

export function FinaliseGameButton({ leagueId, gameId }: { leagueId: string; gameId: string }) {
  return (
    <ConfirmButton
      label="Finalise"
      variant="primary"
      title="Finalise this scoresheet?"
      description="The results will count on the leaderboard. Members can no longer add their own lines, but you can still edit the sheet."
      confirmLabel="Finalise"
      action={() => finaliseGame(leagueId, gameId)}
    />
  );
}

export function DeleteGameButton({ leagueId, gameId }: { leagueId: string; gameId: string }) {
  return (
    <ConfirmButton
      label="Delete"
      variant="danger"
      destructive
      title="Delete this session?"
      description="Its results are removed from the leaderboard and from every player's stats. This cannot be undone."
      confirmLabel="Delete session"
      action={() => deleteGame(leagueId, gameId)}
      redirectTo={`/leagues/${leagueId}/sessions`}
    />
  );
}
