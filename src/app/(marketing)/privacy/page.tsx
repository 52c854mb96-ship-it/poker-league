import type { Metadata } from "next";
import { ContactLine, Prose } from "@/components/prose";
import { APP_NAME } from "@/lib/brand";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <Prose title="Privacy policy" updated="8 December 2026">
      <p>
        {APP_NAME} collects only what it needs to run your leagues. There are no
        ads and no advertising trackers.
      </p>

      <h2>What is stored</h2>
      <ul>
        <li>
          <strong>Account:</strong> your display name, email address and a
          scrambled (hashed) version of your password. Your actual password is
          never stored.
        </li>
        <li>
          <strong>League data:</strong> the leagues you belong to and the
          session results recorded for you by you or other members.
        </li>
        <li>
          <strong>Sign-in sessions:</strong> a session cookie that keeps you
          signed in, together with the IP address and browser type used, to help
          protect your account.
        </li>
      </ul>

      <h2>Who can see what</h2>
      <ul>
        <li>
          Your display name and your results in a league are visible to the
          members of that league only.
        </li>
        <li>Your email address is never shown to other members.</li>
        <li>Leagues are private. Only people with the invite code can join.</li>
      </ul>

      <h2>Cookies</h2>
      <p>
        One essential cookie keeps you signed in. No analytics or advertising
        cookies are set.
      </p>

      <h2>Service providers</h2>
      <p>
        The application and its database are hosted by Railway. Password reset
        emails are sent through Resend. Both process data only to provide the
        service.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>You can change your display name and password on your profile page.</li>
        <li>
          You can delete your account on your profile page at any time. Your
          account details are removed immediately. Results you took part in
          remain in each league’s history under the name “Deleted player”, so
          other members’ standings stay correct.
        </li>
      </ul>
      <ContactLine />
    </Prose>
  );
}
