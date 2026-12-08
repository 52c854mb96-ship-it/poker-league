import type { Metadata } from "next";
import { Article } from "@/components/article";
import { GUIDES, TOOLS } from "@/lib/content";

const entry = GUIDES.find((item) => item.href === "/guides/cash-game-or-tournament-league")!;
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
      related={pick("/guides/how-to-run-a-home-poker-league", "/guides/poker-league-points-systems", "/guides/settling-up-after-a-cash-game")}
    >

      <p>
        Every home game is one of two things. In a <strong>cash game</strong>, chips
        are worth their face value, players can buy more when they run out, and
        anyone can leave when they like. In a <strong>tournament</strong>, everyone
        pays the same entry, gets the same stack, and plays until one person has
        all the chips.
      </p>
      <p>
        A league can be built on either. They produce quite different seasons, so
        it is worth picking the one that fits how your group actually plays.
      </p>

      <h2>How each one feels across a season</h2>
      <table>
        <thead>
          <tr>
            <th />
            <th>Cash league</th>
            <th>Tournament league</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Ranked by</strong></td>
            <td>Net profit or loss</td>
            <td>Points for finishing place</td>
          </tr>
          <tr>
            <td><strong>A night ends</strong></td>
            <td>When you agree to stop</td>
            <td>When one player has everything</td>
          </tr>
          <tr>
            <td><strong>Arriving late</strong></td>
            <td>No problem</td>
            <td>Awkward after the first levels</td>
          </tr>
          <tr>
            <td><strong>Busting early</strong></td>
            <td>Buy back in</td>
            <td>You watch, or deal</td>
          </tr>
          <tr>
            <td><strong>Cost of a night</strong></td>
            <td>Varies with how it goes</td>
            <td>Known in advance</td>
          </tr>
        </tbody>
      </table>

      <h2>Choose a cash league if…</h2>
      <ul>
        <li>
          <strong>People come and go.</strong> Someone always arrives at nine or
          leaves at eleven. A cash game does not care.
        </li>
        <li>
          <strong>Your group is small.</strong> Three or four players make a fine
          cash game and a rather short tournament.
        </li>
        <li>
          <strong>You want the leaderboard to be the plain truth.</strong> Net
          result is the least arguable number in poker. There is no formula to
          dispute.
        </li>
      </ul>
      <p>
        The thing to watch is the stakes. Because players can rebuy, a bad night in
        a cash game has no built-in limit. Agree a maximum buy-in, or a cap on
        rebuys, and keep it at a level nobody minds losing.
      </p>

      <h2>Choose a tournament league if…</h2>
      <ul>
        <li>
          <strong>You want a fixed cost.</strong> Everyone knows what the evening
          costs before they sit down, which makes it easier to invite new people.
        </li>
        <li>
          <strong>You have six or more regulars.</strong> Tournaments get better
          with more players, and points for each place give everyone something to
          play for.
        </li>
        <li>
          <strong>You like a clear winner each night.</strong> A tournament ends
          with a result you can announce. A cash game just stops.
        </li>
      </ul>
      <p>
        The thing to watch here is the clock. Without a blind schedule that keeps
        moving, a home tournament can run past midnight with four people still in.
        Decide the level length up front and use a timer.
      </p>

      <h2>Why not both on one leaderboard?</h2>
      <p>
        It is tempting to count everything in one table. The trouble is that the two
        formats measure different things. A cash result is an amount of money; a
        tournament result is a finishing place. Any way of converting one into the
        other is arbitrary, and whoever is behind will say so.
      </p>
      <p>
        If your group really does play both, run two leagues side by side: same
        people, separate tables. You will quickly find out that the cash-game king
        and the tournament specialist are not the same person, which is more
        interesting anyway.
      </p>

      <h2>Still undecided?</h2>
      <p>
        Start with whichever format you played last time. The best league is the
        one that matches a habit you already have. You can always start the next
        season in the other format.
      </p>

    </Article>
  );
}
