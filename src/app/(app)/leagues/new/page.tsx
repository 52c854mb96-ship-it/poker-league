import type { Metadata } from "next";
import { Suspense } from "react";
import { NewLeagueForm } from "@/components/new-league-form";
import { PageSkeleton } from "@/components/skeletons";
import { PageTitle } from "@/components/ui";
import { addDays, addMonths, todayIn } from "@/lib/dates";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New league" };

async function Content() {
  await requireUser("/leagues/new");
  const today = todayIn("UTC");
  return <NewLeagueForm startsOn={today} endsOn={addDays(addMonths(today, 3), -1)} />;
}

export default function NewLeaguePage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <PageTitle title="Create a league" description="You will be its admin. Invite friends once it exists." />
      <Suspense fallback={<PageSkeleton />}>
        <Content />
      </Suspense>
    </div>
  );
}
