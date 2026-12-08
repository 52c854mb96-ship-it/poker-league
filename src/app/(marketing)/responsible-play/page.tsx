import type { Metadata } from "next";
import Link from "next/link";
import { Article, Callout } from "@/components/article";
import { APP_NAME } from "@/lib/brand";

const description =
  "Poker among friends should stay a game. Ground rules that keep it that way, the warning signs, and where to get free help.";

export const metadata: Metadata = {
  title: "Responsible play",
  description,
  alternates: { canonical: "/responsible-play" },
};

export default function Page() {
  return (
    <Article title="Responsible play" lede={description} updated="2026-12-08" cta={false}>
      <p>
        {APP_NAME} exists for friendly games: the same people, a kitchen table, small stakes
        and a leaderboard to argue about. It keeps score. It does not offer gambling, hold
        money or take bets, and it is for adults aged 18 and over.
      </p>
      <p>
        Even a friendly game involves real money, and for some people that becomes a
        problem. A league runs for months, so it is worth setting it up in a way that keeps
        it enjoyable for everyone at the table.
      </p>

      <h2>Ground rules for a healthy game</h2>
      <ul>
        <li>
          <strong>Play for amounts nobody will miss.</strong> Set the stakes by the member
          with the least to spare, not the most. If anyone hesitates, go lower.
        </li>
        <li>
          <strong>Decide the cost of the night in advance.</strong> A fixed buy-in, or a cap
          on rebuys, means no one can lose more than they agreed to.
        </li>
        <li>
          <strong>No credit and no loans at the table.</strong> When your money for the
          evening is gone, you are done for the evening.
        </li>
        <li>
          <strong>Set a finishing time and keep it.</strong> “One more round” is where bad
          nights get worse.
        </li>
        <li>
          <strong>Points are allowed.</strong> Plenty of leagues play for nothing but the
          leaderboard. It is still poker.
        </li>
        <li>
          <strong>Sitting out is always fine.</strong> Nobody should feel pushed to play, to
          rebuy, or to raise the stakes.
        </li>
      </ul>

      <h2>Signs that something is off</h2>
      <p>Take it seriously if you notice any of these in yourself or a friend:</p>
      <ul>
        <li>Playing to win back what was lost last time.</li>
        <li>Wanting the stakes raised, or losing interest when they are low.</li>
        <li>Borrowing money to play, or being evasive about results.</li>
        <li>Playing more often, or for longer, than intended.</li>
        <li>Poker causing worry, arguments at home, or trouble with bills.</li>
      </ul>
      <p>
        A leaderboard makes results visible. If the numbers next to someone’s name start to
        worry you, say something kind, privately. That is what friends are for.
      </p>

      <Callout title="Free, anonymous help in Norway">
        <p>
          <strong>Hjelpelinjen</strong> is for anyone worried about their own or someone
          else’s gambling. It is run by Lotteritilsynet together with Blå Kors.
        </p>
        <p className="mt-2">
          Phone <a href="tel:+4780080040">800 800 40</a>, weekdays 09:00 to 18:00. Chat on
          weekdays 11:00 to 15:00 at{" "}
          <a href="https://hjelpelinjen.no/" rel="noopener">
            hjelpelinjen.no
          </a>
          . Outside those hours you can write to{" "}
          <a href="mailto:post@hjelpelinjen.no">post@hjelpelinjen.no</a>.
        </p>
      </Callout>
      <p>
        If you live outside Norway, your doctor or your country’s gambling regulator can
        point you to a similar free service.
      </p>

      <h2>Taking a break from {APP_NAME}</h2>
      <p>
        You can leave a league from its members page, or delete your account from your
        profile, at any time. Both take effect immediately.
      </p>

      <h2>Know the rules where you live</h2>
      <p>
        Whether private poker for money is allowed, and under what conditions, depends on
        the country. For Norway, see our summary of{" "}
        <Link href="/guides/home-poker-in-norway">the rules for home poker</Link>.
      </p>
    </Article>
  );
}
