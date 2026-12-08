"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState, type FormEvent } from "react";
import { updateDisplayName } from "@/actions/profile";
import { authClient } from "@/lib/auth-client";
import { describeAuthError } from "./auth-forms";
import { SubmitButton } from "./submit-button";
import { Button, Field, FormMessage, Input } from "./ui";

export function NameForm({ name }: { name: string }) {
  const [state, action] = useActionState(updateDisplayName, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <Field label="Display name" htmlFor="name" hint="Shown on every leaderboard you are on.">
        <Input id="name" name="name" defaultValue={name} maxLength={40} required />
      </Field>
      {state ? (
        state.ok ? (
          <FormMessage tone="success">Name updated.</FormMessage>
        ) : (
          <FormMessage>{state.error}</FormMessage>
        )
      ) : null}
      <SubmitButton variant="secondary" className="self-start" pendingLabel="Saving…">
        Save name
      </SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setPending(true);
    setError("");
    setDone(false);
    const result = await authClient.changePassword({
      currentPassword: String(form.get("current")),
      newPassword: String(form.get("next")),
      revokeOtherSessions: true,
    });
    setPending(false);
    if (result.error) {
      setError(describeAuthError(result.error));
      return;
    }
    formElement.reset();
    setDone(true);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <Field label="Current password" htmlFor="current">
        <Input id="current" name="current" type="password" autoComplete="current-password" required />
      </Field>
      <Field label="New password" htmlFor="next" hint="At least 8 characters. Other devices are signed out.">
        <Input
          id="next"
          name="next"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
        />
      </Field>
      <FormMessage>{error}</FormMessage>
      {done ? <FormMessage tone="success">Password changed.</FormMessage> : null}
      <Button type="submit" variant="secondary" className="self-start" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </Button>
    </form>
  );
}

export function DeleteAccountForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const result = await authClient.deleteUser({ password: String(form.get("password")) });
    if (result.error) {
      setError(describeAuthError(result.error));
      setPending(false);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <p className="text-[15px] leading-snug text-muted">
        Your account is removed immediately. Results you took part in stay in each
        league under the name “Deleted player” so other members' standings remain
        correct. A league where you are the only member is deleted.
      </p>
      <Field label="Confirm with your password" htmlFor="delete-password">
        <Input
          id="delete-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </Field>
      <FormMessage>{error}</FormMessage>
      <Button type="submit" variant="danger" className="self-start" disabled={pending}>
        {pending ? "Deleting…" : "Delete my account"}
      </Button>
    </form>
  );
}
