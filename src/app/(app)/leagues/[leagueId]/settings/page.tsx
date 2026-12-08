import type { Metadata } from "next";
import { Suspense } from "react";
import {
  DeleteLeagueForm,
  LeagueSettingsForm,
  RegenerateInviteButton,
} from "@/components/settings-forms";
import { PageSkeleton } from "@/components/skeletons";
import { LeaguePictureForm } from "@/components/picture-uploader";
import { Card, EmptyState, LeagueEmblem, SectionTitle } from "@/components/ui";
import { countryOptions } from "@/lib/countries";
import { getLeagueContext } from "@/lib/data/leagues";
import { displayInviteCode } from "@/lib/invite";

export const metadata: Metadata = { title: "League settings" };

async function Settings({ params }: { params: Promise<{ leagueId: string }> }) {
  const { leagueId } = await params;
  const ctx = await getLeagueContext(leagueId);

  if (!ctx.isAdmin) {
    return <EmptyState title="Admins only">Only league admins can change settings.</EmptyState>;
  }

  return (
    <div className="rise flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <SectionTitle>League</SectionTitle>
        <Card className="p-5">
          <LeaguePictureForm
            leagueId={leagueId}
            hasPicture={Boolean(ctx.league.image)}
            preview={<LeagueEmblem name={ctx.league.name} image={ctx.league.image} size={72} />}
          />
        </Card>
        <Card className="p-5">
          <LeagueSettingsForm
            leagueId={leagueId}
            name={ctx.league.name}
            tagline={ctx.league.tagline}
            currency={ctx.league.currency}
            sessionPolicy={ctx.league.sessionPolicy}
            country={ctx.country}
            countries={countryOptions()}
          />
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Invite code</SectionTitle>
        <Card className="flex flex-col items-start gap-3 p-5">
          <p className="text-[15px] leading-snug text-muted">
            Current code:{" "}
            <span className="tabular font-semibold text-text">
              {displayInviteCode(ctx.league.inviteCode)}
            </span>
            . Replace it if the link has been shared with someone who should not
            be able to join.
          </p>
          <RegenerateInviteButton leagueId={leagueId} />
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Danger zone</SectionTitle>
        <Card className="border-loss/30 p-5">
          <DeleteLeagueForm leagueId={leagueId} name={ctx.league.name} />
        </Card>
      </section>
    </div>
  );
}

export default function SettingsPage({ params }: PageProps<"/leagues/[leagueId]/settings">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Settings params={params} />
    </Suspense>
  );
}
