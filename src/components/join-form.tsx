"use client";

import { useActionState } from "react";
import { joinLeague } from "@/actions/leagues";
import { SubmitButton } from "./submit-button";
import { FormMessage, Input } from "./ui";

/** Join with a typed code, or with a fixed code from an invite link. */
export function JoinForm({ code, label = "Join league" }: { code?: string; label?: string }) {
  const [state, action] = useActionState(joinLeague, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      {code ? (
        <input type="hidden" name="code" value={code} />
      ) : (
        <Input
          name="code"
          aria-label="Invite code"
          placeholder="Invite code, e.g. K7M2-9XQP"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={12}
          required
          className="tabular uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal"
        />
      )}
      {state && !state.ok ? <FormMessage>{state.error}</FormMessage> : null}
      <SubmitButton variant={code ? "primary" : "secondary"} pendingLabel="Joining…">
        {label}
      </SubmitButton>
    </form>
  );
}
