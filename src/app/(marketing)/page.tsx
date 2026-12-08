import Link from "next/link";
import { ContentList } from "@/components/article";
import { Avatar, Badge, Card, LinkButton } from "@/components/ui";
import { APP_TAGLINE } from "@/lib/brand";
import { cn } from "@/lib/cn";
import { GUIDES, TOOLS } from "@/lib/content";

const SAMPLE = [
  { name: "Ingrid", games: 9, net: "+1,840" },
  { name: "Marcus", games: 10, net: "+620" },
  { name: "Sofie", games: 8, net: "+95" },
  { name: "Jonas", games: 10, net: "−780" },
  { name: "Emil", games: 7, net: "−1,775" },
];

const STEPS = [
  {
    title: "Create a league",
    body: "Pick cash games or tournaments, choose your currency and set the season dates. It takes about a minute.",
  },
  {
    title: "Invite the table",
    body: "Share one link or an 8-character code. Friends who have not signed up yet can still be added as guests.",
  },
  {
    title: "Log each game night",
    body: "One shared scoresheet per night. Fill in everyone at once, or let each player add their own line.",
  },
];

const FEATURES = [
  {
    title: "Standings that update themselves",
    body: "Cash leagues rank by net result. Tournament leagues rank by points that scale with how many showed up.",
  },
  {
    title: "A sheet that checks the maths",
    body: "For cash games the scoresheet tells you when buy-ins and cash-outs do not balance, and by how much.",
  },
  {
    title: "Seasons with an ending",
    body: "Set start and end dates. When a season ends the final table is archived and the next one starts clean.",
  },
  {
    title: "Stats worth arguing about",
    body: "Best night, worst night, win rate, streaks and a profit chart for every player in the league.",
  },
];

export default function LandingPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-5">
      <section className="grid items-center gap-10 pb-16 pt-10 md:grid-cols-[1.1fr_1fr] md:pt-20">
        <div>
          <Badge tone="gold">Free while in beta</Badge>
          <h1 className="mt-5 font-display text-[42px] leading-[1.05] sm:text-[56px]">
            {APP_TAGLINE}
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
            Private poker leagues for you and your friends. Log each game night
            in under a minute and settle who is actually the best player.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="/sign-up">Start a league</LinkButton>
            <LinkButton href="/sign-up" variant="secondary">
              I have an invite code
            </LinkButton>
          </div>
        </div>

        <Card className="overflow-hidden shadow-2xl shadow-black/50" aria-hidden>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <p className="font-display text-[19px] leading-snug">Thursday Night Poker</p>
              <p className="text-[13px] text-muted">Spring season · 10 sessions</p>
            </div>
            <Badge tone="felt">18 days left</Badge>
          </div>
          <ol>
            {SAMPLE.map((row, index) => (
              <li
                key={row.name}
                className={cn(
                  "flex items-center gap-3 border-b border-line px-5 py-3 last:border-b-0",
                  index === 0 && "leader-row",
                )}
              >
                <span
                  className={cn(
                    "tabular flex size-7 items-center justify-center rounded-full text-sm font-semibold",
                    index === 0 ? "btn-primary text-ink" : "text-faint",
                  )}
                >
                  {index + 1}
                </span>
                <Avatar name={row.name} size={32} />
                <span className="flex-1 font-medium">{row.name}</span>
                <span className="tabular hidden text-[13px] text-muted sm:inline">
                  {row.games} played
                </span>
                <span
                  className={cn(
                    "tabular w-20 text-right font-semibold",
                    row.net.startsWith("+") ? "text-win" : "text-loss",
                  )}
                >
                  {row.net}
                </span>
              </li>
            ))}
          </ol>
        </Card>
      </section>

      <section className="border-t border-line py-14">
        <h2 className="font-display text-[28px] leading-tight">Playing in three steps</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <Card className="h-full p-5">
                <span className="tabular flex size-8 items-center justify-center rounded-full border border-gold/50 text-sm font-semibold text-gold">
                  {index + 1}
                </span>
                <h3 className="mt-4 font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{step.body}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line py-14">
        <h2 className="font-display text-[28px] leading-tight">Built for the home game</h2>
        <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <div key={feature.title}>
              <h3 className="font-semibold">{feature.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{feature.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-line py-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-[28px] leading-tight">Guides and tools</h2>
          <Link href="/guides" className="text-[15px] font-medium text-gold hover:text-gold-bright">
            All guides
          </Link>
        </div>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
          Free to use, no account needed: how to set up a league, score it fairly and settle up
          without an argument.
        </p>
        <div className="mt-8 grid gap-x-6 gap-y-2.5 lg:grid-cols-2">
          <ContentList entries={GUIDES.slice(0, 3)} />
          <ContentList entries={TOOLS} />
        </div>
        <div className="mt-12 flex flex-col items-start gap-4 rounded-card border border-felt bg-felt/25 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-[22px]">Ready for your next game night?</p>
            <p className="mt-1 text-[15px] text-muted">
              Set up the league now and log the first session tonight.
            </p>
          </div>
          <LinkButton href="/sign-up">Start a league</LinkButton>
        </div>
      </section>
    </div>
  );
}
