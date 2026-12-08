import type { Metadata } from "next";
import Link from "next/link";
import { Article, ToolCard } from "@/components/article";
import { SettleCalculator } from "@/components/tools/settle-calculator";
import { GUIDES, TOOLS } from "@/lib/content";

const entry = TOOLS.find((item) => item.href === "/tools/settle-up")!;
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
      
      related={pick("/guides/settling-up-after-a-cash-game", "/tools/payout-calculator", "/guides/cash-game-or-tournament-league")}
    >

      <ToolCard>
        <SettleCalculator />
      </ToolCard>

      <h2>How it works</h2>
      <p>
        Type each player’s total buy-in (including rebuys and top-ups) and what they
        cashed out. The calculator first checks that the table balances: everything
        cashed out must equal everything bought in. If it does not, a number is
        wrong, and it tells you by how much.
      </p>
      <p>
        Then it lists the payments. The biggest loser pays the biggest winner first,
        and so on, which keeps the number of transfers low: never more than the
        number of players minus one.
      </p>
      <p>
        Stuck on a table that will not balance? The guide to{" "}
        <Link href="/guides/settling-up-after-a-cash-game">settling up after a cash
        game</Link> lists the usual causes. Nothing you type here is sent anywhere;
        the sums happen in your browser.
      </p>

    </Article>
  );
}
