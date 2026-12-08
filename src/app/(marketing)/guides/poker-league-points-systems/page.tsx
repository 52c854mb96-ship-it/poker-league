import type { Metadata } from "next";
import { Article, Callout, ToolCard } from "@/components/article";
import { PointsCalculator } from "@/components/tools/points-calculator";
import { GUIDES, TOOLS } from "@/lib/content";

const entry = GUIDES.find((item) => item.href === "/guides/poker-league-points-systems")!;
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
      minutes={5}
      related={pick("/tools/points-calculator", "/guides/home-tournament-payouts", "/guides/how-to-run-a-home-poker-league")}
    >

      <p>
        In a tournament league, the points system is the rulebook for the whole
        season. It decides whether turning up every week beats winning twice,
        whether a ten-player night is worth more than a four-player one, and how
        far ahead a hot streak can carry someone. There is no single correct
        system, but each one rewards something different, and it helps to choose
        on purpose.
      </p>

      <h2>What a good system does</h2>
      <ul>
        <li>
          <strong>It is simple enough to work out at the table.</strong> If nobody
          can say what second place is worth tonight, nobody feels the pressure of
          the bubble.
        </li>
        <li>
          <strong>It rewards finishing higher, every place.</strong> Sixth should
          always be better than seventh, or people stop caring once they are short.
        </li>
        <li>
          <strong>It handles different turnouts.</strong> Beating nine players is
          harder than beating three.
        </li>
        <li>
          <strong>It keeps the season open.</strong> A single win should help a
          lot, but not end the race.
        </li>
      </ul>

      <h2>System 1: fixed points per place</h2>
      <p>
        First gets 10, second gets 7, third gets 5, and so on down a fixed table,
        whatever the turnout. This is the easiest system to explain and the one most
        groups start with.
      </p>
      <p>
        Its weakness is small nights. Winning a four-player game earns the same as
        winning a ten-player game, so the player who happens to attend the quiet
        nights gets a bargain.
      </p>

      <h2>System 2: points that scale with turnout</h2>
      <p>
        Here the points depend on how many people played. Last place earns 1 point,
        each place above earns one more, and the winner gets a bonus on top. With
        six players and a 2-point winner bonus, the night pays 8, 5, 4, 3, 2 and 1.
        With ten players the winner earns 12.
      </p>
      <p>
        Bigger nights are worth more, everybody who shows up earns something, and
        the sums are easy to do in your head. This is the system Poker League uses
        for tournament leagues. Try it:
      </p>
      <ToolCard>
        <PointsCalculator />
      </ToolCard>

      <h2>System 3: top-heavy formulas</h2>
      <p>
        Some leagues use a formula in which points fall away quickly below first
        place, for example dividing the number of players by the finishing position,
        or taking a square root of it. These systems reward winning far more than
        consistency, which suits competitive groups.
      </p>
      <p>
        The cost is clarity. If working out tonight’s points needs a spreadsheet,
        the table loses the running commentary of “you need to outlast her to stay
        ahead”, and that commentary is half the fun.
      </p>

      <h2>System 4: money as points</h2>
      <p>
        You can skip points entirely and rank the league on net winnings. This is
        the natural system for cash games, where the amount won is the result. For
        tournaments it tends to work badly: a few big prizes dominate, and most
        players sit on the same small negative number all season.
      </p>

      <h2>Choices that matter more than the formula</h2>
      <h3>Count all nights, or only the best ones?</h3>
      <p>
        Counting every session rewards attendance. Counting each player’s best
        results (say, the best 8 of 12) is kinder to people who miss a few nights,
        but makes the standings harder to follow mid-season. If you count
        everything, set the season length so that missing one or two nights is not
        fatal.
      </p>
      <h3>Should rebuys cost points?</h3>
      <p>
        Usually not. Rebuys already cost money. Mixing them into the points makes
        the table harder to read for little gain.
      </p>
      <h3>What about ties?</h3>
      <p>
        Decide the tiebreak before the season: most wins, then most second places,
        is the common choice. A shared title is fine too, as long as everyone knew
        that was possible.
      </p>

      <Callout title="Our recommendation">
        Start with points that scale with turnout and a small winner bonus. It is
        fair across big and small nights, anyone can calculate it, and it keeps
        every seat at the table playing for something until they bust.
      </Callout>

    </Article>
  );
}
