import type { Metadata } from "next";
import Link from "next/link";
import { Article, Callout } from "@/components/article";
import { GUIDES, TOOLS } from "@/lib/content";

const entry = GUIDES.find((item) => item.href === "/guides/home-poker-in-norway")!;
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
      related={pick("/guides/how-to-run-a-home-poker-league", "/responsible-play", "/tools/payout-calculator")}
    >
      <Callout title="Read this first">
        This is a summary for ordinary players, not legal advice, and rules change. The
        Norwegian Gambling and Foundation Authority (Lotteritilsynet) is the regulator and
        the place to ask if you are unsure. The official sources are linked at the end.
      </Callout>

      <p>
        Norway regulates gambling strictly, and most poker for money needs a licence. There
        is one exception that matters to friends who play at home. It was last checked
        against the official texts on 8 December 2026.
      </p>

      <h2>The exception for private poker</h2>
      <p>
        The gambling regulation allows poker for money without a licence when all three of
        these are true:
      </p>
      <ol>
        <li>
          <strong>It is played in a private home.</strong>
        </li>
        <li>
          <strong>At most 20 players take part.</strong>
        </li>
        <li>
          <strong>No player stakes more than 1,000 kroner per gathering</strong>, and the game
          does not have a professional character.
        </li>
      </ol>
      <p>
        Poker played with no stake and no prize is not gambling at all under the Act, so
        none of this applies to a game for points only.
      </p>

      <h2>What the regulator says the conditions mean</h2>
      <ul>
        <li>
          <strong>A private home means a home.</strong> Lotteritilsynet lists workplaces,
          restaurants, pubs, clubs and hotel rooms as places that do not count.
        </li>
        <li>
          <strong>The 1,000 kroner limit is per player for the whole gathering.</strong> A
          game that runs past midnight is still one gathering. Rebuys and top-ups count
          towards the limit.
        </li>
        <li>
          <strong>The 20-player limit is for the gathering.</strong> You may not bring in new
          players to replace those who drop out.
        </li>
        <li>
          <strong>No professional character.</strong> According to Lotteritilsynet this rules
          out gaming clubs, larger tournaments and events in private homes, and poker
          organised by an organiser.
        </li>
        <li>
          <strong>No paid help.</strong> Nobody may be paid to run the game or deal.
        </li>
        <li>
          <strong>No credit.</strong> Play with money people have with them, not on loans.
        </li>
        <li>
          <strong>Everyone must be 18 or older.</strong> The Act sets an 18-year age limit,
          and the regulation says the exceptions to it do not apply to private poker.
        </li>
        <li>
          <strong>Not online.</strong> The Act says these private games may not be carried
          out on digital platforms. The exception is for people sitting around a real table.
        </li>
      </ul>
      <p>
        Lotteritilsynet also recommends, as advice rather than a rule, playing in tournament
        form with a single buy-in and no rebuys. That makes it easy to know in advance what
        the evening costs and to stay under the limit.
      </p>

      <h2>What this means for a league among friends</h2>
      <p>
        The rules are written about individual gatherings. They do not mention leagues,
        seasons or keeping score between nights, and we have not found official guidance
        that does. So we cannot tell you where the regulator would draw the line, and you
        should not read this as a green light.
      </p>
      <p>
        What the texts do make clear is the kind of game the exception is meant for: friends,
        at home, for small sums, with nobody organising it as a business or earning from it.
        If your league looks like that every single night, each night stays inside the
        conditions above. Practical habits that keep it there:
      </p>
      <ul>
        <li>Play at members’ homes, never at a venue.</li>
        <li>
          Cap what one player can put in over an evening, rebuys included, at 1,000 kroner or
          less. Most friendly leagues play far below it.
        </li>
        <li>Keep it to people who actually know each other, and well under 20 at a time.</li>
        <li>
          Pay out the whole prize pool on the night. No fee for the host, no rake, no paid
          dealer.
        </li>
        <li>Adults only.</li>
        <li>Do not advertise the game or recruit strangers to it.</li>
      </ul>
      <p>
        If you want certainty about your own set-up, ask Lotteritilsynet. They answer
        questions from the public.
      </p>

      <h2>Where Poker League fits</h2>
      <p>
        Poker League is a scoreboard. No poker is played on it, it does not hold or move
        money, and it takes no part in your games. You play at a real table and type in the
        results afterwards. The amounts you record are your own notes. Staying within the
        rules for the games themselves is up to you and your group.
      </p>

      <h2>If it stops being fun</h2>
      <p>
        Hjelpelinjen is the free, anonymous Norwegian helpline for people worried about their
        own or someone else’s gambling: <strong>800 800 40</strong>. More on our{" "}
        <Link href="/responsible-play">responsible play</Link> page.
      </p>

      <h2>Official sources</h2>
      <ul>
        <li>
          <a href="https://lottstift.no/for-spillere/poker-i-norge/" rel="noopener">
            Lotteritilsynet: Poker i Norge
          </a>{" "}
          (in Norwegian)
        </li>
        <li>
          <a href="https://lottstift.no/for-spillere/poker-i-norge/vilkar-for-private-pokerlag/" rel="noopener">
            Lotteritilsynet: Vilkår for private pokerlag
          </a>{" "}
          (in Norwegian)
        </li>
        <li>
          <a href="https://lovdata.no/dokument/NL/lov/2022-03-18-12" rel="noopener">
            Pengespilloven (the Gambling Act)
          </a>
          , sections 7 and 22
        </li>
        <li>
          <a href="https://lovdata.no/dokument/SF/forskrift/2022-11-17-1978" rel="noopener">
            Pengespillforskriften (the gambling regulation)
          </a>
          , sections 13 and 36
        </li>
      </ul>
    </Article>
  );
}
