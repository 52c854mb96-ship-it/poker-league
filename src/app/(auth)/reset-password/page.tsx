import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "New password" };

export default function Page() {
  return (
    <>
      <h1 className="font-display text-[28px] leading-tight">Choose a new password</h1>
      <p className="mb-6 mt-1.5 text-[15px] text-muted">You will be signed out on other devices.</p>
      <Suspense fallback={<div className="skeleton h-64" />}>
        <ResetPasswordForm />
      </Suspense>
    </>
  );
}
