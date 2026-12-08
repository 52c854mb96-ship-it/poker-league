"use client";

import { useActionState } from "react";
import { deleteLeague, regenerateInviteCode, updateLeagueSettings } from "@/actions/leagues";
import type { SessionPolicy } from "@/db/schema";
import { CURRENCIES } from "@/lib/money";
import { ConfirmButton } from "./confirm-button";
import { SubmitButton } from "./submit-button";
import { Field, FormMessage, Input, Select } from "./ui";

export function LeagueSettingsForm({
  leagueId,
  name,
  tagline,
  currency,
  sessionPolicy,
  country,
  countries,
}: {
  leagueId: string;
  name: string;
  tagline: string | null;
  currency: string;
  sessionPolicy: SessionPolicy;
  country: string | null;
  countries: [string, string][];
}) {
  const [state, action] = useActionState(updateLeagueSettings, null);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="leagueId" value={leagueId} />
      <Field label="League name" htmlFor="settings-league-name">
        <Input id="settings-league-name" name="name" defaultValue={name} maxLength={50} required />
      </Field>
      <Field
        label="Tagline (optional)"
        htmlFor="settings-tagline"
        hint="One line under the league name. An inside joke works well."
      >
        <Input
          id="settings-tagline"
          name="tagline"
          defaultValue={tagline ?? ""}
          maxLength={80}
          placeholder="Thursdays at Jonas’s. Bring snacks."
        />
      </Field>
      <Field
        label="Currency"
        htmlFor="settings-currency"
        hint="Changes how amounts are displayed. Recorded numbers are not converted."
      >
        <Select id="settings-currency" name="currency" defaultValue={currency}>
          {CURRENCIES.map(([code, label]) => (
            <option key={code} value={code}>
              {code} · {label}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label="Where you play"
        htmlFor="settings-country"
        hint="Picked up from the time zone of the device that created the league. It decides which local rules the league shows."
      >
        <Select id="settings-country" name="country" defaultValue={country ?? ""}>
          <option value="">Not set</option>
          {countries.map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label="Who can start a session"
        htmlFor="sessionPolicy"
        hint="Members can always add their own line to an open sheet."
      >
        <Select id="sessionPolicy" name="sessionPolicy" defaultValue={sessionPolicy}>
          <option value="members">Any member</option>
          <option value="admins">Admins only</option>
        </Select>
      </Field>
      {state ? (
        state.ok ? (
          <FormMessage tone="success">Settings saved.</FormMessage>
        ) : (
          <FormMessage>{state.error}</FormMessage>
        )
      ) : null}
      <SubmitButton className="self-start" pendingLabel="Saving…">
        Save settings
      </SubmitButton>
    </form>
  );
}

export function RegenerateInviteButton({ leagueId }: { leagueId: string }) {
  return (
    <ConfirmButton
      label="Replace invite code"
      size="md"
      title="Replace the invite code?"
      description="The current link and code stop working immediately. Members already in the league are not affected."
      confirmLabel="Replace code"
      action={() => regenerateInviteCode(leagueId)}
    />
  );
}

export function DeleteLeagueForm({ leagueId, name }: { leagueId: string; name: string }) {
  const [state, action] = useActionState(deleteLeague, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="leagueId" value={leagueId} />
      <Field
        label={`Type “${name}” to confirm`}
        htmlFor="confirm"
        hint="This deletes the league, its seasons and every logged session for all members. It cannot be undone."
      >
        <Input id="confirm" name="confirm" autoComplete="off" required />
      </Field>
      {state && !state.ok ? <FormMessage>{state.error}</FormMessage> : null}
      <SubmitButton variant="danger" className="self-start" pendingLabel="Deleting…">
        Delete league
      </SubmitButton>
    </form>
  );
}
