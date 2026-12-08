"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { leaveFor } from "./auth-forms";
import { Button } from "./ui";

export function SignOutButton({ variant = "secondary" }: { variant?: "ghost" | "secondary" }) {
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    await authClient.signOut();
    leaveFor("/");
  }

  return (
    <Button variant={variant} onClick={signOut} disabled={pending}>
      {pending ? "Signing out…" : "Sign out"}
    </Button>
  );
}
