"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { Button, Field, FormMessage, Input } from "./ui";

/** Only same-site paths are allowed as post-login destinations. */
function safeNext(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return "/leagues";
  }
  return next;
}

/**
 * A brand-new account has no leagues, so the only places worth sending it are
 * an invite it came in through, the new-league form, or the welcome screen.
 * Anything else (say, a link to a league it is not part of) would dead-end.
 */
function destinationAfterSignUp(next: string | null): string {
  const path = safeNext(next);
  return path.startsWith("/join/") || path === "/leagues/new" ? path : "/leagues";
}

/**
 * Signing in or out changes what every page shows, so start from a clean
 * page load instead of patching the pages already on screen.
 */
export function leaveFor(path: string) {
  window.location.assign(path);
}

function withNext(path: string, next: string | null): string {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

const FRIENDLY_ERRORS: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password do not match an account.",
  USER_ALREADY_EXISTS: "An account with that email already exists. Try signing in.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with that email already exists. Try signing in.",
  PASSWORD_TOO_SHORT: "Use a password of at least 8 characters.",
  PASSWORD_TOO_LONG: "Use a password shorter than 128 characters.",
  INVALID_EMAIL: "Enter a valid email address.",
  INVALID_TOKEN: "This reset link has expired or was already used. Request a new one.",
  INVALID_PASSWORD: "That password is not correct.",
};

export function describeAuthError(
  error: { code?: string; message?: string; status?: number } | null | undefined,
): string {
  if (!error) return "";
  if (error.status === 429) return "Too many attempts. Wait a minute and try again.";
  if (error.code && FRIENDLY_ERRORS[error.code]) return FRIENDLY_ERRORS[error.code];
  return error.message || "Something went wrong. Please try again.";
}

export function SignInForm() {
  const next = useSearchParams().get("next");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const result = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (result.error) {
      setError(describeAuthError(result.error));
      setPending(false);
      return;
    }
    leaveFor(safeNext(next));
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Email" htmlFor="signin-email">
        <Input id="signin-email" name="email" type="email" autoComplete="email" required autoFocus />
      </Field>
      <Field label="Password" htmlFor="signin-password">
        <Input
          id="signin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </Field>
      <FormMessage>{error}</FormMessage>
      <Button type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      <div className="flex flex-col gap-2 text-sm text-muted">
        <Link href="/forgot-password" className="self-start hover:text-text">
          Forgot your password?
        </Link>
        <p>
          New here?{" "}
          <Link href={withNext("/sign-up", next)} className="text-gold hover:text-gold-bright">
            Create an account
          </Link>
        </p>
      </div>
    </form>
  );
}

export function SignUpForm() {
  const next = useSearchParams().get("next");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    if (name.length < 2) {
      setError("Use a name of at least 2 characters.");
      return;
    }
    setPending(true);
    setError("");
    const result = await authClient.signUp.email({
      name,
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (result.error) {
      setError(describeAuthError(result.error));
      setPending(false);
      return;
    }
    leaveFor(destinationAfterSignUp(next));
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field
        label="Name"
        htmlFor="signup-name"
        hint="This is how you appear on leaderboards. You can change it later."
      >
        <Input
          id="signup-name"
          name="name"
          autoComplete="nickname"
          required
          maxLength={40}
          autoFocus
        />
      </Field>
      <Field label="Email" htmlFor="signup-email">
        <Input id="signup-email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Password" htmlFor="signup-password" hint="At least 8 characters.">
        <Input
          id="signup-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={128}
        />
      </Field>
      <FormMessage>{error}</FormMessage>
      <Button type="submit" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-[13px] leading-snug text-faint">
        By creating an account you confirm that you are 18 or older, that you will follow{" "}
        <Link href="/local-rules" className="underline hover:text-text">
          the law where you play
        </Link>
        , and that you agree to the{" "}
        <Link href="/terms" className="underline hover:text-text">
          terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline hover:text-text">
          privacy policy
        </Link>
        .
      </p>
      <p className="text-sm text-muted">
        Already have an account?{" "}
        <Link href={withNext("/sign-in", next)} className="text-gold hover:text-gold-bright">
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const result = await authClient.requestPasswordReset({
      email: String(form.get("email")),
      redirectTo: "/reset-password",
    });
    setPending(false);
    if (result.error) {
      setError(describeAuthError(result.error));
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-4">
        <FormMessage tone="success">
          If an account uses that email, a reset link is on its way. It expires in one hour.
        </FormMessage>
        <Link href="/sign-in" className="text-sm text-gold hover:text-gold-bright">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Email" htmlFor="forgot-email">
        <Input id="forgot-email" name="email" type="email" autoComplete="email" required autoFocus />
      </Field>
      <FormMessage>{error}</FormMessage>
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
      <Link href="/sign-in" className="text-sm text-muted hover:text-text">
        Back to sign in
      </Link>
    </form>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");
  const linkError = params.get("error");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (!token || linkError) {
    return (
      <div className="flex flex-col gap-4">
        <FormMessage>
          This reset link has expired or was already used. Request a new one.
        </FormMessage>
        <Link href="/forgot-password" className="text-sm text-gold hover:text-gold-bright">
          Request a new link
        </Link>
      </div>
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const result = await authClient.resetPassword({
      newPassword: String(form.get("password")),
      token: token!,
    });
    if (result.error) {
      setError(describeAuthError(result.error));
      setPending(false);
      return;
    }
    router.replace("/sign-in?reset=1");
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="New password" htmlFor="reset-password" hint="At least 8 characters.">
        <Input
          id="reset-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={128}
          autoFocus
        />
      </Field>
      <FormMessage>{error}</FormMessage>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}

export function PasswordResetNotice() {
  const reset = useSearchParams().get("reset");
  if (!reset) return null;
  return (
    <div className="mb-4">
      <FormMessage tone="success">Password updated. Sign in with your new password.</FormMessage>
    </div>
  );
}
