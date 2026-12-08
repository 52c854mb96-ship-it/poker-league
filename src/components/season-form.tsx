"use client";

import { useActionState, useEffect, useState } from "react";
import { deleteSeason, saveSeason } from "@/actions/seasons";
import { ConfirmButton } from "./confirm-button";
import { SubmitButton } from "./submit-button";
import { Button, Field, FormMessage, Input } from "./ui";

type SeasonValues = { id?: string; name: string; startsOn: string; endsOn: string };

/** Create a season, or edit one when `season.id` is set. Collapsed by default. */
export function SeasonForm({
  leagueId,
  season,
  triggerLabel,
  canDelete = false,
}: {
  leagueId: string;
  season: SeasonValues;
  triggerLabel: string;
  canDelete?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(saveSeason, null);
  const prefix = season.id ?? "new";

  useEffect(() => {
    if (state?.ok) setOpen(false);
  }, [state]);

  if (!open) {
    return (
      <Button variant={season.id ? "ghost" : "secondary"} size="sm" onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>
    );
  }

  return (
    <form
      action={action}
      className="flex w-full basis-full flex-col gap-3 rounded-xl border border-line-strong bg-ink/40 p-4"
    >
      <input type="hidden" name="leagueId" value={leagueId} />
      {season.id ? <input type="hidden" name="seasonId" value={season.id} /> : null}
      <Field label="Season name" htmlFor={`${prefix}-name`}>
        <Input id={`${prefix}-name`} name="name" defaultValue={season.name} maxLength={40} required />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Starts" htmlFor={`${prefix}-start`}>
          <Input id={`${prefix}-start`} name="startsOn" type="date" defaultValue={season.startsOn} required />
        </Field>
        <Field label="Ends" htmlFor={`${prefix}-end`}>
          <Input id={`${prefix}-end`} name="endsOn" type="date" defaultValue={season.endsOn} required />
        </Field>
      </div>
      {state && !state.ok ? <FormMessage>{state.error}</FormMessage> : null}
      <div className="flex flex-wrap items-center gap-2">
        <SubmitButton size="sm" pendingLabel="Saving…">
          {season.id ? "Save season" : "Create season"}
        </SubmitButton>
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        {season.id && canDelete ? (
          <ConfirmButton
            label="Delete season"
            variant="ghost"
            destructive
            className="ml-auto"
            title={`Delete ${season.name}?`}
            description="Only seasons without any logged sessions can be deleted."
            confirmLabel="Delete season"
            action={() => deleteSeason(leagueId, season.id!)}
          />
        ) : null}
      </div>
    </form>
  );
}
