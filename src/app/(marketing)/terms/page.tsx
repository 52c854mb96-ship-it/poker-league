import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, OperatorDetails, Prose } from "@/components/prose";
import { APP_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Terms",
  description: `The terms for using ${APP_NAME}, a scorekeeping tool for private poker games among friends.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <Prose title="Terms of use" updated="8 December 2026">
      <p>
        {APP_NAME} is a scorekeeping tool for private poker games among friends.
        By using it you agree to these terms.
      </p>

      <h2>Who provides the service</h2>
      <OperatorDetails />

      <h2>What the service is, and is not</h2>
      <ul>
        <li>
          <strong>It keeps score.</strong> You record who played and how each
          game night ended, and the service turns that into leaderboards and
          statistics.
        </li>
        <li>
          <strong>It is not a gambling service.</strong> No poker is played on
          the platform. It does not accept deposits, hold balances, take bets,
          pay out winnings or move money between people in any way.
        </li>
        <li>
          Amounts you enter are records that you and your friends type in. They
          are not verified and create no claim against anyone.
        </li>
      </ul>

      <h2>Your responsibilities</h2>
      <ul>
        <li>
          <strong>You follow the law where you play.</strong> Whether and how you may play
          poker for money depends on the country, and sometimes the region, your games
          take place in. Keeping your games within that law is your responsibility, and
          you agree to do so.
        </li>
        <li>
          <strong>You must be 18 or older</strong> to create an account, and old enough to
          play poker legally where you live if that age is higher.
        </li>
        <li>
          Each league has a country, taken from the time zone of the device that created
          it and adjustable by the league’s admins. For the countries in our{" "}
          <Link href="/local-rules">rules by country</Link> the league shows a summary of
          the local conditions. These summaries are a help, not legal advice, and a
          country not being listed does not mean that playing for money is allowed there.
        </li>
        <li>
          Do not use the service to organise poker as a business, to advertise games to
          strangers, or to promote gambling services.
        </li>
        <li>Keep your password private and do not use someone else’s account.</li>
        <li>
          Do not use the service to harass people, to break the law, or to
          disrupt it for others.
        </li>
      </ul>

      <h2>Leagues and content</h2>
      <ul>
        <li>
          League admins decide who is in their league and can correct or remove
          its sessions. Disagreements about results are between the members.
        </li>
        <li>
          When you leave a league or delete your account, results you took part
          in stay on that league’s history so that other members’ standings
          remain correct. After account deletion they are shown under an
          anonymous name.
        </li>
      </ul>

      <h2>Availability</h2>
      <p>
        The service is in beta and provided as is, without guarantees. Features
        may change, and data loss, while unlikely, is possible. We may suspend
        accounts that break these terms.
      </p>

      <h2>Advertising</h2>
      <p>
        The service is free. We may show advertising on the public pages. It is kept
        separate from our own content and is never shown inside your leagues.
      </p>

      <h2>Governing law</h2>
      <p>
        These terms are governed by Norwegian law. If you use the service as a consumer,
        this does not take away any rights you have under the mandatory consumer protection
        rules of the country where you live. The rules for the poker games themselves are
        those of the place where you play.
      </p>

      <h2>Changes</h2>
      <p>
        If these terms change in a way that matters, the new version will be
        posted here with a new date.
      </p>
      <ContactLine />
    </Prose>
  );
}
