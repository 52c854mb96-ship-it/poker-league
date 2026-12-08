"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { Button, FormMessage } from "./ui";

type Result = { ok: true } | { ok: false; error: string };

/**
 * A button that asks "are you sure?" in a dialog before running a server
 * action. Shows the action's error message in the dialog when it fails.
 */
export function ConfirmButton({
  label,
  title,
  description,
  confirmLabel,
  action,
  variant = "secondary",
  size = "sm",
  destructive = false,
  redirectTo,
  className,
}: {
  label: ReactNode;
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  action: () => Promise<Result>;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "md" | "sm";
  destructive?: boolean;
  /** Where to go after success. Defaults to refreshing the current page. */
  redirectTo?: string;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function run() {
    setError("");
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      dialog.current?.close();
      if (redirectTo) router.replace(redirectTo);
      else router.refresh();
    });
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => {
          setError("");
          dialog.current?.showModal();
        }}
      >
        {label}
      </Button>
      <dialog
        ref={dialog}
        className="m-auto w-[min(92vw,26rem)] rounded-card border border-line-strong bg-surface p-0 text-text shadow-2xl"
      >
        <div className="flex flex-col gap-3 p-5">
          <h2 className="text-lg font-semibold">{title}</h2>
          {description ? (
            <div className="text-[15px] leading-snug text-muted">{description}</div>
          ) : null}
          <FormMessage>{error}</FormMessage>
          <div className="mt-2 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => dialog.current?.close()} disabled={pending}>
              Cancel
            </Button>
            <Button variant={destructive ? "danger" : "primary"} onClick={run} disabled={pending}>
              {pending ? "Working…" : confirmLabel}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
