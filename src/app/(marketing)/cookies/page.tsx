import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/consent";
import { Facts, Prose } from "@/components/prose";
import { APP_NAME } from "@/lib/brand";
import { CONSENT_MAX_AGE_DAYS, OPTIONAL_PURPOSES } from "@/lib/consent";

export const metadata: Metadata = {
  title: "Cookies",
  description: `Every cookie ${APP_NAME} uses, what it is for, who sets it and how long it lasts.`,
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  const adsOn = OPTIONAL_PURPOSES.includes("ads");
  const hasOptional = OPTIONAL_PURPOSES.length > 0;
  return (
    <Prose title="Cookies" updated="8 December 2026">
      <p>
        A cookie is a small piece of text a website stores in your browser. Norwegian law
        (the Electronic Communications Act, section 3-15) lets a site store what is strictly
        necessary to deliver a service you asked for. Anything beyond that needs your
        consent first.
      </p>
      <p>
        {hasOptional
          ? `${APP_NAME} uses one necessary cookie, and optional cookies only if you agree.`
          : `${APP_NAME} currently uses necessary cookies only. That is why you are not shown a consent banner: there is nothing to ask permission for.`}
      </p>

      <h2>Necessary cookies</h2>
      <p>These are always on, because the site cannot work without them.</p>
      <Facts
        items={[
          {
            title: <code>better-auth.session_token</code>,
            rows: [
              [
                "Purpose",
                "Keeps you signed in. It holds a random session identifier, nothing about you. It is only set when you sign in or create an account.",
              ],
              ["Set by", APP_NAME],
              ["Lasts", "Until you sign out, or 30 days after you last used the site"],
            ],
          },
          {
            title: <code>pl_consent</code>,
            rows: [
              [
                "Purpose",
                "Remembers your answer about optional cookies, so you are not asked on every page. It is only set once you have answered.",
              ],
              ["Set by", APP_NAME],
              ["Lasts", `${CONSENT_MAX_AGE_DAYS} days, then you are asked again`],
            ],
          },
        ]}
      />
      <p>
        On the secure (https) site the session cookie’s name starts with{" "}
        <code>__Secure-</code>. Nothing is stored in your browser’s local storage.
      </p>

      <h2>Optional cookies</h2>
      {hasOptional ? (
        <>
          <p>
            These are off until you say yes. Saying no takes one tap and changes nothing about
            how the site works.
          </p>
          {adsOn ? (
            <Facts
              items={[
                {
                  title: <strong>Advertising</strong>,
                  rows: [
                    [
                      "Purpose",
                      <>
                        Shows and measures ads on the public pages (guides and tools). Ads are never
                        shown inside your leagues. Google describes its advertising cookies at{" "}
                        <a href="https://policies.google.com/technologies/cookies" rel="noopener">
                          policies.google.com/technologies/cookies
                        </a>
                        .
                      </>,
                    ],
                    ["Set by", "Google Ireland Limited"],
                  ],
                },
              ]}
            />
          ) : null}
        </>
      ) : (
        <p>
          None. There are no analytics, advertising or social media cookies on this site
          today. If that changes, this page will be updated first, the new cookies will be
          off by default, and you will be asked before anything is stored.
        </p>
      )}

      <h2>Changing your mind</h2>
      <p>
        You can review or change your choice whenever you like. Use the{" "}
        <CookieSettingsButton className="text-gold underline underline-offset-2" /> link here
        or at the bottom of every page. Withdrawing consent is as easy as giving it.
      </p>
      <p>
        You can also delete cookies in your browser’s settings. If you delete the session
        cookie you are signed out.
      </p>

      <h2>More</h2>
      <p>
        The <Link href="/privacy">privacy policy</Link> explains what personal data is stored
        and your rights. The Norwegian Communications Authority (Nkom) and the Data
        Protection Authority (Datatilsynet) supervise the cookie rules.
      </p>
    </Prose>
  );
}
