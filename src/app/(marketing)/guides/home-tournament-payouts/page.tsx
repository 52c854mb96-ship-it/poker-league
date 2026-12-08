import type { Metadata } from "next";
import Link from "next/link";
import { Article, Callout } from "@/components/article";
import { GUIDES, TOOLS } from "@/lib/content";

const entry = GUIDES.find((item) => item.href === "/guides/home-tournament-payouts")!;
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
      section={{ href: "/guides", label: "Guides" }}
      title={entry.title}
      lede={entry.description}
      updated={entry.updated}
      minutes={4}
      related={pick("/tools/payout-calculator", "/guides/poker-league-points-systems", "/guides/how-to-run-a-home-poker-league")}
    >

      <p>
        In a home tournament the prize pool is simply every buy-in and rebuy added
        together. How you divide it shapes the whole evening: how careful people
        play near the end, how the short stacks feel, and whether the player who
        finishes third goes home pleased or annoyed. Decide the split before the
        first hand and announce it.
      </p>

      <h2>How many places to pay</h2>
      <p>
        A useful rule of thumb is to pay about <strong>one player in four</strong>.
        Fewer than that and most of the table has nothing to play for once they are
        short. More than that and the prizes at the bottom are barely worth a
        buy-in.
      </p>
      <table>
        <thead>
          <tr>
            <th>Players</th>
            <th>Places paid</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>2 to 4</td><td>1</td></tr>
          <tr><td>5 to 7</td><td>2</td></tr>
          <tr><td>8 to 12</td><td>3</td></tr>
          <tr><td>13 to 18</td><td>4</td></tr>
        </tbody>
      </table>

      <h2>How steep to make it</h2>
      <p>
        These splits are common starting points for small tournaments. They are
        conventions, not rules, so adjust them to taste.
      </p>
      <table>
        <thead>
          <tr>
            <th>Places paid</th>
            <th>Split</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>1</td><td>100%</td></tr>
          <tr><td>2</td><td>65% / 35%</td></tr>
          <tr><td>3</td><td>50% / 30% / 20%</td></tr>
          <tr><td>4</td><td>45% / 27% / 18% / 10%</td></tr>
        </tbody>
      </table>
      <p>
        A <strong>steeper</strong> split (more to first) rewards winning and makes
        the final heads-up matter. A <strong>flatter</strong> split spreads the
        money and suits friendly groups where the same person tends to win.
      </p>
      <Callout title="A popular home-game tweak">
        Make the last paid place worth exactly one buy-in, so that player “gets
        their money back”. It softens the bubble and keeps short stacks fighting.
      </Callout>
      <p>
        The <Link href="/tools/payout-calculator">payout calculator</Link> works
        out the amounts for any number of players and rounds them to sensible
        figures while keeping the total equal to the pool.
      </p>

      <h2>Rebuys and add-ons</h2>
      <p>
        Rebuys go into the same prize pool. That means the pool is not known until
        the rebuy period ends, so announce the split as percentages at the start and
        the amounts once rebuys close. Set a clear cut-off, such as the end of the
        third blind level, and stick to it.
      </p>

      <h2>Deals at the end</h2>
      <p>
        When two or three players are left, they often agree to split the remaining
        prize money rather than play it out. That is fine if every remaining player
        agrees freely; nobody should be pressured into it.
      </p>
      <ul>
        <li>
          <strong>Even chop:</strong> the remaining prizes are shared equally. Quick
          and friendly, fair when stacks are similar.
        </li>
        <li>
          <strong>Chip chop:</strong> shared in proportion to chips. Simple, but it
          overpays the chip leader.
        </li>
        <li>
          <strong>Save:</strong> each remaining player takes a fixed amount now and
          they play on for the rest. A good compromise.
        </li>
      </ul>
      <p>
        If you are running a league, decide in advance how a deal affects league
        points. The usual answer: the money can be split, but the tournament is
        still played to a finish for the points, or the points follow chip counts at
        the moment of the deal.
      </p>

      <h2>Taking something off the top</h2>
      <p>
        Some groups set aside a small part of every pool for a season-end prize or
        the snack fund. If you do, agree it openly, keep it small, and make sure all
        of it goes back to the players. A host who keeps a share of the pool for
        themselves is running a different kind of game, and in many countries that
        changes its legal status.
      </p>

    </Article>
  );
}
