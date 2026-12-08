import type { Metadata } from "next";
import Link from "next/link";
import { Article, ToolCard } from "@/components/article";
import { PayoutCalculator } from "@/components/tools/payout-calculator";
import { GUIDES, TOOLS } from "@/lib/content";

const entry = TOOLS.find((item) => item.href === "/tools/payout-calculator")!;
const pick = (...hrefs: string[]) => [...GUIDES, ...TOOLS].filter((item) => hrefs.includes(item.href));

export const metadata: Metadata = {
  title: entry.title,
  description: entry.description,
  alternates: { canonical: entry.href },
  openGraph: { title: entry.title, description: entry.description, type: "article" },
};

export default function Page() {
  return (
    <Article
      section={{ href: "/tools", label: "Tools" }}
      title={entry.title}
      lede={entry.description}
      updated={entry.updated}
      
      related={pick("/guides/home-tournament-payouts", "/tools/points-calculator", "/tools/settle-up")}
    >

      <ToolCard>
        <PayoutCalculator />
      </ToolCard>

      <h2>How it works</h2>
      <p>
        The prize pool is the buy-in multiplied by the number of entries: every
        player, plus every rebuy. The calculator suggests paying about one player in
        four and uses a standard split for that many places. Prizes below first are
        rounded down to the step you choose, and first place takes whatever remains,
        so the prizes always add up to exactly the pool.
      </p>
      <p>
        Want a different shape? Change the number of places paid. Fewer places make
        the tournament more winner-takes-all; more places keep more of the table
        interested for longer. Our guide to{" "}
        <Link href="/guides/home-tournament-payouts">prize payouts for home
        tournaments</Link> explains the trade-offs, rebuys and end-of-night deals.
      </p>
      <p>
        Nothing you type here is sent anywhere. The sums happen in your browser.
      </p>

    </Article>
  );
}
