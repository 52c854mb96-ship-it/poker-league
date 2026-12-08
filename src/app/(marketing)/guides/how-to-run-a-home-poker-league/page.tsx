import type { Metadata } from "next";
import Link from "next/link";
import { Article, Callout } from "@/components/article";
import { GUIDES, TOOLS } from "@/lib/content";

const entry = GUIDES.find((item) => item.href === "/guides/how-to-run-a-home-poker-league")!;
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
      minutes={6}
      related={pick("/guides/poker-league-points-systems", "/guides/cash-game-or-tournament-league", "/tools/settle-up")}
    >

      <p>
        A regular poker night becomes a league the moment results carry over from one
        evening to the next. That one change gives every hand a little more weight,
        gives the quiet months a storyline, and settles the oldest argument at the
        table: who is actually the best player in the group.
      </p>
      <p>
        You do not need much to run one. You need a format everyone agrees on, a
        schedule people can keep, a handful of house rules written down, and someone
        (or something) keeping score. This guide walks through each of those.
      </p>

      <h2>1. Pick one format and stick to it</h2>
      <p>
        Decide first whether the league counts <strong>cash games</strong> or{" "}
        <strong>tournaments</strong>. In a cash league the leaderboard is simply each
        player’s running profit or loss. In a tournament league players earn points
        for where they finish each night.
      </p>
      <p>
        Both work. What does not work is mixing them on one leaderboard, because a
        big cash win and a tournament win are not measured in the same thing. If your
        group plays both, run two leagues. Our guide to{" "}
        <Link href="/guides/cash-game-or-tournament-league">choosing a format</Link>{" "}
        goes through the trade-offs.
      </p>

      <h2>2. Set a season with an end date</h2>
      <p>
        A league with no end slowly stops mattering: whoever ran hot in the first
        month is uncatchable by the sixth. Seasons fix that. Everyone starts from
        zero again, and the last few nights before the deadline are the best of the
        year.
      </p>
      <ul>
        <li>
          <strong>Three to four months</strong> suits most groups that play every
          week or two. That is 8 to 14 sessions, enough for luck to even out a bit.
        </li>
        <li>
          <strong>A calendar year</strong> suits groups that only manage a game a
          month.
        </li>
        <li>
          Fix the end date in advance and do not move it because someone is one
          good night from first place.
        </li>
      </ul>

      <h2>3. Agree the house rules before the first hand</h2>
      <p>
        Most poker-night disputes are not about cards. They are about things nobody
        decided beforehand. Write down the answers to these and share them in the
        group chat:
      </p>
      <ul>
        <li>The buy-in, and whether rebuys or top-ups are allowed (and until when).</li>
        <li>For tournaments: starting stack, blind levels and how many places are paid.</li>
        <li>For cash games: the blinds, the minimum and maximum buy-in, and a finishing time.</li>
        <li>What happens when someone has to leave early.</li>
        <li>Whether a night counts if only three people show up.</li>
        <li>How guests are handled: do their results count on the leaderboard?</li>
      </ul>
      <Callout title="A rule worth having">
        Set a minimum number of sessions to qualify for the season title, for example
        half of them. It stops one lucky night from winning a season and gives
        regulars the credit they deserve.
      </Callout>

      <h2>4. Keep the stakes friendly</h2>
      <p>
        A league runs for months, so the stakes have to be an amount that every
        single member is comfortable losing on a bad night, every time. If anyone
        hesitates, go lower. Many leagues play for small buy-ins and let the
        leaderboard carry the real competition; some play for points only.
      </p>
      <p>
        Check what the law says where you live, too. Rules for private games differ
        a lot between countries. See{" "}
        <Link href="/local-rules">home poker rules by country</Link> for the ones we have
        checked.
      </p>

      <h2>5. Record every night the same way</h2>
      <p>
        The league lives or dies on its bookkeeping. If results are scattered across
        photos of napkins and half-remembered chat messages, people stop trusting
        the table and stop caring about it.
      </p>
      <ul>
        <li>
          <strong>Record on the night</strong>, while everyone is still at the table
          and can confirm their own line.
        </li>
        <li>
          <strong>For cash games, check that the table balances.</strong> Total
          cashed out must equal total bought in. If it does not, find the mistake
          before people go home. Our{" "}
          <Link href="/tools/settle-up">settle-up calculator</Link> does the check
          for you.
        </li>
        <li>
          <strong>Let anyone record.</strong> The host should not have to be at
          every game for it to count.
        </li>
        <li>
          <strong>Make corrections visible.</strong> If a result is edited later,
          everyone should be able to see that it was.
        </li>
      </ul>

      <h2>6. Give the season an ending</h2>
      <p>
        Announce the final standings, name the champion, and mark it somehow. A
        cheap trophy that changes hands each season does more for a league than a
        bigger prize pool. Then reset and start again, ideally with one rule tweak
        the group voted on.
      </p>

      <h2>A quick checklist</h2>
      <ol>
        <li>Choose cash or tournament.</li>
        <li>Set season dates and a minimum number of sessions.</li>
        <li>Write down buy-in, rebuys and the early-leaver rule.</li>
        <li>Decide how results are recorded and who can correct them.</li>
        <li>Invite everyone to one shared scoreboard.</li>
        <li>Play.</li>
      </ol>

    </Article>
  );
}
