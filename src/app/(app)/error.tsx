"use client";

import { Button } from "@/components/ui";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="font-display text-[24px] leading-tight">Something went wrong</h1>
      <p className="max-w-sm text-[15px] leading-snug text-muted">
        The page could not be loaded. Your data is safe. Try again in a moment.
      </p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
