import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotPasswordForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Forgot password" };

export default function Page() {
  return (
    <>
      <h1 className="font-display text-[28px] leading-tight">Reset your password</h1>
      <p className="mb-6 mt-1.5 text-[15px] text-muted">Enter your email and we will send you a link to choose a new password.</p>
      <Suspense fallback={<div className="skeleton h-64" />}>
        <ForgotPasswordForm />
      </Suspense>
    </>
  );
}
