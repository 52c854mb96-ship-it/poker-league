import type { Metadata } from "next";
import Link from "next/link";
import { Article, ToolCard } from "@/components/article";
import { PointsCalculator } from "@/components/tools/points-calculator";
import { GUIDES, TOOLS } from "@/lib/content";

const entry = TOOLS.find((item) => item.href === "/tools/points-calculator")!;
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
      
      related={pick("/guides/poker-league-points-systems", "/tools/payout-calculator", "/guides/how-to-run-a-home-poker-league")}
    >

      <ToolCard>
        <PointsCalculator />
      </ToolCard>

      <h2>The system</h2>
      <p>
        This is the scoring used by tournament leagues on Poker League. Last place
        earns 1 point and each place above earns one more, so a bigger turnout makes
        the night worth more. The winner gets 2 bonus points on top. Six players
        gives 8, 5, 4, 3, 2 and 1.
      </p>
      <p>
        It is one of several reasonable ways to score a league. Our guide to{" "}
        <Link href="/guides/poker-league-points-systems">poker league points
        systems</Link> compares it with fixed tables and top-heavy formulas.
      </p>

    </Article>
  );
}
