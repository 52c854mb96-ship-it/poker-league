import type { Metadata } from "next";
import Link from "next/link";
import { OperatorDetails, Prose } from "@/components/prose";
import { APP_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: "About",
  description: `What ${APP_NAME} is, who runs it, how it is paid for and how to get in touch.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <Prose title={`About ${APP_NAME}`} updated="8 December 2026">
      <p>
        {APP_NAME} is a scoreboard for poker nights among friends. You create a private
        league, invite the people you play with, and record each game night on a shared
        scoresheet. The site turns that into a season leaderboard, player statistics and a
        running history of who did what.
      </p>

      <h2>What it is not</h2>
      <p>
        It is not a gambling service. No poker is played here, and the site never takes
        deposits, holds balances, accepts bets or moves money between people. The amounts in
        a league are notes that its members type in about games they played at a real
        table.
      </p>
      <p>
        It is for adults aged 18 and over. Whether you may play poker for money, and under
        what conditions, depends on where you live, and following that law is up to you. We
        have summarised <Link href="/local-rules">the rules for the countries we have checked</Link>.
        Please also read our page on <Link href="/responsible-play">responsible play</Link>.
      </p>

      <h2>Who runs it</h2>
      <OperatorDetails />

      <h2>How it is paid for</h2>
      <p>
        {APP_NAME} is free to use. To cover running costs we may show advertising on the
        public pages, such as the guides and tools. Advertising will be clearly separate
        from our own content, will never appear inside your leagues, and will only use
        cookies if you have agreed. We do not accept advertising for gambling.
      </p>

      <h2>Guides and tools</h2>
      <p>
        The <Link href="/guides">guides</Link> and <Link href="/tools">tools</Link> are written
        and maintained by us and free for anyone to use, with or without an account. If you
        spot a mistake, tell us and we will fix it.
      </p>

      <h2>The small print</h2>
      <p>
        <Link href="/terms">Terms of use</Link> · <Link href="/privacy">Privacy policy</Link> ·{" "}
        <Link href="/cookies">Cookies</Link>
      </p>
    </Prose>
  );
}
