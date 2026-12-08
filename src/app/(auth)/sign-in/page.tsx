import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm, PasswordResetNotice } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <>
      <h1 className="font-display text-[28px] leading-tight">Welcome back</h1>
      <p className="mb-6 mt-1.5 text-[15px] text-muted">Sign in to see your leagues.</p>
      <Suspense fallback={<div className="skeleton h-64" />}>
        <PasswordResetNotice /><SignInForm />
      </Suspense>
    </>
  );
}
