import type { Metadata } from "next";
import Link from "next/link";
import { Article, Callout } from "@/components/article";
import { GUIDES, TOOLS } from "@/lib/content";

const entry = GUIDES.find((item) => item.href === "/guides/settling-up-after-a-cash-game")!;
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
      related={pick("/tools/settle-up", "/guides/cash-game-or-tournament-league", "/guides/how-to-run-a-home-poker-league")}
    >

      <p>
        The cards are put away, it is late, and the chips on the table do not match
        the money in the tin. Every home cash game ends up here sooner or later.
        Settling up is simple arithmetic, but it goes wrong for predictable
        reasons, and a small routine prevents nearly all of them.
      </p>

      <h2>The one rule: the table must balance</h2>
      <p>
        Poker among friends moves money around; it does not create or destroy it.
        So at the end of the night:
      </p>
      <Callout>
        <strong>Everything cashed out must equal everything bought in.</strong> If
        it does not, a number is wrong. Do not pay anyone until it does.
      </Callout>
      <p>
        Add up every buy-in, including rebuys and top-ups. Add up every final
        stack. The two totals should be identical. Each player’s result is their
        cash-out minus their total buy-in, and all the results together should add
        up to exactly zero.
      </p>

      <h2>When it does not balance</h2>
      <p>These are the usual culprits, roughly in order of how often they happen:</p>
      <ol>
        <li>
          <strong>A forgotten rebuy.</strong> Somebody took another stack at
          midnight and nobody wrote it down. If the table is short of money, start
          here.
        </li>
        <li>
          <strong>Chips counted wrong.</strong> Recount the biggest stacks first; a
          miscount there moves the total most.
        </li>
        <li>
          <strong>Chips that left the table.</strong> One in a pocket, two under a
          cushion, a stack lent to a neighbour and never returned.
        </li>
        <li>
          <strong>Someone who left early.</strong> Their cash-out was paid from the
          tin but not recorded.
        </li>
        <li>
          <strong>Mixed chip values.</strong> Two colours that look alike in low
          light.
        </li>
      </ol>
      <p>
        The size of the gap is a clue. A gap of exactly one buy-in is almost always
        a missing rebuy. A small odd amount is usually a counting slip.
      </p>

      <h2>A routine that prevents the mess</h2>
      <ul>
        <li>
          <strong>One person runs the bank.</strong> Only they hand out chips, and
          every buy-in is written down the moment it happens.
        </li>
        <li>
          <strong>Record cash-outs as people leave</strong>, not from memory at the
          end.
        </li>
        <li>
          <strong>Count in pairs.</strong> Each player counts their own stack and
          the player on their left checks it.
        </li>
        <li>
          <strong>Check the balance before anyone stands up.</strong> Mistakes are
          easy to fix while everybody is still in the room.
        </li>
      </ul>

      <h2>Who pays whom</h2>
      <p>
        If you play with a cash tin, settling is easy: everyone cashes out from the
        tin. More and more groups play without cash and settle by bank transfer
        afterwards, and then the question is who should send what to whom.
      </p>
      <p>
        The neat way is to have the biggest loser pay the biggest winner as much as
        possible, then repeat with whoever is left. Suppose the night ended like
        this:
      </p>
      <table>
        <thead>
          <tr>
            <th>Player</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Ada</td><td>+300</td></tr>
          <tr><td>Di</td><td>+50</td></tr>
          <tr><td>Cy</td><td>−150</td></tr>
          <tr><td>Ben</td><td>−200</td></tr>
        </tbody>
      </table>
      <p>
        Ben pays Ada 200. Cy pays Ada the remaining 100, then pays Di 50. Three
        payments and everyone is square. With this method you never need more
        payments than the number of players minus one.
      </p>
      <p>
        You do not have to do it by hand. Put the buy-ins and cash-outs into the{" "}
        <Link href="/tools/settle-up">settle-up calculator</Link> and it checks the
        balance and lists the payments.
      </p>

      <h2>Keep the record</h2>
      <p>
        Once the table balances, write the results down somewhere permanent. A
        season of balanced, agreed results is what turns a regular game into a
        league, and it is a lot easier to do on the night than to reconstruct a
        month later.
      </p>

    </Article>
  );
}
