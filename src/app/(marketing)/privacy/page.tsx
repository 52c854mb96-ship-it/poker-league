import type { Metadata } from "next";
import Link from "next/link";
import { Facts, OperatorDetails, Prose } from "@/components/prose";
import { APP_NAME } from "@/lib/brand";
import { OPTIONAL_PURPOSES } from "@/lib/consent";

export const metadata: Metadata = {
  title: "Privacy",
  description: `What ${APP_NAME} stores about you, why, for how long, who else handles it, and your rights.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const adsOn = OPTIONAL_PURPOSES.includes("ads");
  return (
    <Prose title="Privacy policy" updated="8 December 2026">
      <p>
        {APP_NAME} collects only what it needs to run your leagues. This page explains what
        is stored, why, for how long, who else handles it, and what you can do about it. It
        follows the EU General Data Protection Regulation (GDPR), which applies in Norway
        through the Personal Data Act.
      </p>

      <h2>Who is responsible</h2>
      <OperatorDetails />
      <p>The operator is the data controller for the personal data described here.</p>

      <h2>What is stored, why, and on what legal basis</h2>
      <Facts
        items={[
          {
            title: (
              <>
                <strong>Account:</strong> display name, email address, and a scrambled (hashed)
                password. Your actual password is never stored.
              </>
            ),
            rows: [
              ["Why", "To give you an account, sign you in and let you reset your password."],
              ["Legal basis", "Needed to provide the service you signed up for (GDPR art. 6(1)(b))."],
            ],
          },
          {
            title: (
              <>
                <strong>Profile picture</strong>, if you add one. It is shrunk to a small square in
                your browser before upload.
              </>
            ),
            rows: [
              ["Why", "To show next to your name in your leagues."],
              ["Legal basis", "Needed to provide a feature you chose to use (art. 6(1)(b))."],
            ],
          },
          {
            title: (
              <>
                <strong>League data:</strong> the leagues you belong to and the results recorded
                for you, by you or by other members. Leagues can also have a name, tagline and
                picture. A league has a time zone and a country, taken from the time zone the
                browser reports when the league is created. We do not ask for your location and
                do not look it up from your IP address.
              </>
            ),
            rows: [
              [
                "Why",
                "To keep scoresheets, leaderboards, statistics and the activity feed, and to show the league the rules for private games in its country.",
              ],
              [
                "Legal basis",
                "Needed to provide the service (art. 6(1)(b)). For results that other members record about you, including when you are added as a guest without an account: the league’s legitimate interest in keeping an accurate record of its own games (art. 6(1)(f)).",
              ],
            ],
          },
          {
            title: (
              <>
                <strong>Sign-in sessions:</strong> a session cookie, with the IP address and
                browser type used.
              </>
            ),
            rows: [
              ["Why", "To keep you signed in and to protect accounts against misuse."],
              [
                "Legal basis",
                "Needed to provide the service (art. 6(1)(b)) and our legitimate interest in keeping it secure (art. 6(1)(f)).",
              ],
            ],
          },
          {
            title: (
              <>
                <strong>Attempt counters:</strong> how many sign-in, sign-up and password reset
                attempts came from an IP address in the last few minutes.
              </>
            ),
            rows: [
              ["Why", "To stop password guessing and abuse."],
              ["Legal basis", "Our legitimate interest in keeping the service secure (art. 6(1)(f))."],
            ],
          },
        ]}
      />
      <p>
        You are not required by law to give us any of this, but without a name, email
        address and password we cannot create an account. We do not use your data for
        automated decisions or profiling, we do not sell it, and we do not send marketing
        email.
      </p>
      <p>
        Amounts recorded in a league are members’ own notes about their private games. We do
        not treat them as financial information and never handle money.
      </p>

      <h2>Who can see what</h2>
      <ul>
        <li>
          Your display name, profile picture and results in a league are visible to the
          members of that league only.
        </li>
        <li>Your email address is never shown to other members.</li>
        <li>Leagues are private. Only people with the invite code can join.</li>
        <li>
          Pictures are served from long, random web addresses rather than behind a sign-in,
          so someone who is given a picture’s exact address can open it. A league’s name,
          picture and tagline are also shown to anyone who opens its invite link.
        </li>
      </ul>

      <h2>How long it is kept</h2>
      <ul>
        <li>
          <strong>Account details and profile picture:</strong> until you delete your
          account. Deletion takes effect immediately. A replaced or removed picture is
          deleted at once.
        </li>
        <li>
          <strong>Results in a league:</strong> for as long as the league exists. If you
          delete your account, your results stay in the league’s history under the name
          “Deleted player”, no longer linked to you, so other members’ standings remain
          correct. When a league is deleted, all its results are deleted.
        </li>
        <li>
          <strong>Sign-in sessions:</strong> a session ends when you sign out, and otherwise
          expires 30 days after you last used it.
        </li>
        <li>
          <strong>Password reset links:</strong> valid for one hour.
        </li>
        <li>
          <strong>Attempt counters:</strong> a few minutes.
        </li>
      </ul>

      <h2>Who else handles the data</h2>
      <p>We use these service providers (data processors). They may only use the data to provide their service to us.</p>
      <ul>
        <li>
          <strong>Railway</strong> (USA) hosts the application and its database.
        </li>
        <li>
          <strong>Resend</strong> (USA) delivers password reset emails.
          It receives your email address and name when you ask for a reset.
        </li>
        {adsOn ? (
          <li>
            <strong>Google Ireland Limited</strong> shows advertising on the public pages, and
            only stores advertising cookies if you have agreed. See the{" "}
            <Link href="/cookies">cookies page</Link>.
          </li>
        ) : null}
      </ul>
      <h3>Transfers outside the EEA</h3>
      <p>
        These providers are based in the United States, so your data may be processed there.
        Such transfers rely on the European Commission’s adequacy decision for the EU-US Data
        Privacy Framework where the provider is certified under it, and otherwise on the
        Commission’s standard contractual clauses. You can ask us for more information about
        the safeguards.
      </p>

      <h2>Cookies</h2>
      <p>
        {adsOn
          ? "One necessary cookie keeps you signed in. Advertising cookies are only used if you agree, and you can change your mind at any time."
          : "One necessary cookie keeps you signed in. There are currently no analytics or advertising cookies, and no ads."}{" "}
        The <Link href="/cookies">cookies page</Link> lists every cookie. If we ever introduce
        optional cookies, they will be off until you say yes.
      </p>

      <h2>Your rights</h2>
      <p>You have the right to:</p>
      <ul>
        <li>see the personal data we hold about you and get a copy of it;</li>
        <li>have incorrect data corrected. You can change your name, picture and password yourself on your profile page;</li>
        <li>have your data erased. You can delete your account yourself on your profile page at any time;</li>
        <li>have the processing restricted, or object to processing that is based on legitimate interests;</li>
        <li>receive the data you gave us in a commonly used format (data portability);</li>
        <li>withdraw a consent you have given, as easily as you gave it.</li>
      </ul>
      <p>
        If a league has recorded results about you as a guest and you want them removed or
        linked to your own account, ask an admin of that league or write to us.
      </p>
      <p>
        To use any of these rights, write to the address above. We answer within one month,
        free of charge.
      </p>
      <h3>Complaints</h3>
      <p>
        If you think we handle your data wrongly, please tell us first. You also have the
        right to complain to the Norwegian Data Protection Authority: Datatilsynet, Postboks
        458 Sentrum, 0105 Oslo,{" "}
        <a href="https://www.datatilsynet.no/" rel="noopener">
          datatilsynet.no
        </a>
        .
      </p>

      <h2>Age</h2>
      <p>{APP_NAME} is for adults. You must be 18 or older to create an account.</p>

      <h2>Changes</h2>
      <p>
        If this policy changes in a way that matters, the new version is posted here with a
        new date before the change takes effect.
      </p>
    </Prose>
  );
}
