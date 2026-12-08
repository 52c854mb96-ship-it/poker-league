import type { Metadata } from "next";
import { ContactLine, Prose } from "@/components/prose";
import { APP_NAME } from "@/lib/brand";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <Prose title="Terms of use" updated="8 December 2026">
      <p>
        {APP_NAME} is a scorekeeping tool for private poker games among friends.
        By using it you agree to these terms.
      </p>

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
          Whether and how you may play poker for money depends on where you
          live. Following the law that applies to your games is your
          responsibility.
        </li>
        <li>You must be old enough to play poker legally where you live.</li>
        <li>Keep your password private and do not use someone else's account.</li>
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
          in stay on that league's history so that other members' standings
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

      <h2>Changes</h2>
      <p>
        If these terms change in a way that matters, the new version will be
        posted here with a new date.
      </p>
      <ContactLine />
    </Prose>
  );
}
