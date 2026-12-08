import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return (
    <>
      <h1 className="font-display text-[28px] leading-tight">Create your account</h1>
      <p className="mb-6 mt-1.5 text-[15px] text-muted">Free to use. No card, no ads.</p>
      <Suspense fallback={<div className="skeleton h-64" />}>
        <SignUpForm />
      </Suspense>
    </>
  );
}
