import type { Metadata } from "next";
import Link from "next/link";
import { Article, Callout, ContentList } from "@/components/article";
import { APP_NAME } from "@/lib/brand";
import { countryName } from "@/lib/countries";
import { LOCAL_RULES } from "@/lib/rules";

const description =
  "Whether friends may play poker for money at home depends on the country. Here is what we have checked, country by country, and what to do everywhere else.";

export const metadata: Metadata = {
  title: "Home poker rules by country",
  description,
  alternates: { canonical: "/local-rules" },
};

const updated = LOCAL_RULES.map((rules) => rules.checked).sort().at(-1)!;

export default function Page() {
  return (
    <Article title="Home poker rules by country" lede={description} updated={updated} cta={false}>
      <Callout title="Read this first">
        These are summaries for ordinary players, not legal advice, and rules change. Each
        page links the official texts it is based on and says when they were last read. If
        you are unsure about your own game, ask the gambling regulator in your country.
      </Callout>

      <h2>You follow the law where you play</h2>
      <p>
        {APP_NAME} is used by groups of friends in different countries, and the law on
        playing cards for money is not the same in any two of them. Some countries allow a
        friendly game at home with few conditions. Some set limits on stakes or on how many
        may play. Some do not allow it at all. By using {APP_NAME} you agree to keep your
        games within the law that applies where you play.
      </p>
      <p>
        A game for points only, with no stake and no prize, is a different matter. In most
        places it is not gambling, and {APP_NAME} works just as well for it.
      </p>

      <h2>How a league gets its country</h2>
      <p>
        When someone creates a league, we read the time zone their phone or computer is set
        to and take the country from that. A phone in Oslo reports the time zone
        “Europe/Oslo”, so the league is treated as a Norwegian one. We do not ask for your
        location, and we do not look it up from your IP address. If the guess is wrong, a
        league admin can change the country under the league’s settings.
      </p>
      <p>
        The country decides what the league shows: the local rules before a session is
        logged, a reminder when a scoresheet goes past a limit in those rules, and the
        currency a new league starts in.
      </p>

      <h2>Countries we have checked</h2>
      <div className="not-prose">
        <ContentList
          entries={LOCAL_RULES.map((rules) => ({
            href: `/local-rules/${rules.slug}`,
            title: countryName(rules.country),
            description: rules.summary,
            updated: rules.checked,
          }))}
        />
      </div>

      <h2>Everywhere else</h2>
      <p>
        For every other country the league shows a reminder to find out what applies
        locally. That is not a sign that home poker is allowed there, or that it is
        forbidden. It only means we have not read the law. Rules can also differ inside a
        country, as they do between the states of the United States. Good places to ask:
      </p>
      <ul>
        <li>the national or regional gambling regulator,</li>
        <li>the police or the local authority, in countries where they license small games,</li>
        <li>a lawyer, if money or a venue beyond a kitchen table is involved.</li>
      </ul>

      <h2>If it stops being fun</h2>
      <p>
        Free, confidential help exists in most countries. Our{" "}
        <Link href="/responsible-play">responsible play</Link> page lists the helplines for
        the countries above.
      </p>
    </Article>
  );
}
