import type { Metadata } from "next";
import Link from "next/link";
import { Article, Callout } from "@/components/article";
import { APP_NAME } from "@/lib/brand";
import { countryName } from "@/lib/countries";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { rulesBySlug, type LocalRules } from "@/lib/rules";

function mustFind(slug: string): LocalRules {
  const rules = rulesBySlug(slug);
  if (!rules) throw new Error(`No local rules for "${slug}"`);
  return rules;
}

/**
 * Each checked country has its own small page file under
 * app/(marketing)/local-rules/<slug>, so the pages are plain static routes.
 * A unit test fails if a country in lib/rules.ts has no page.
 */
export function localRulesMetadata(slug: string): Metadata {
  const rules = mustFind(slug);
  return {
    title: `Home poker rules in ${countryName(rules.country)}`,
    description: `${rules.summary} A short summary with links to the official sources.`,
    alternates: { canonical: `/local-rules/${rules.slug}` },
  };
}

export function LocalRulesPage({ slug }: { slug: string }) {
  const rules = mustFind(slug);
  const name = countryName(rules.country);
  const { maxPlayers, maxStake } = rules.limits;

  return (
    <Article
      section={{ href: "/local-rules", label: "Rules by country" }}
      title={`Home poker rules in ${name}`}
      lede={rules.summary}
      updated={rules.checked}
    >
      <Callout title="Read this first">
        This is a summary for ordinary players, not legal advice, and rules change. It was
        last checked against the official sources on {formatDate(rules.checked)}. They are
        linked at the end.
      </Callout>

      <h2>What the rules say</h2>
      <ul>
        {rules.conditions.map((condition) => (
          <li key={condition}>{condition}</li>
        ))}
      </ul>
      {rules.minimumAge ? (
        <p>
          The minimum age is <strong>{rules.minimumAge}</strong>.
        </p>
      ) : null}

      {rules.caveats.length > 0 ? (
        <>
          <h2>What is less clear</h2>
          <ul>
            {rules.caveats.map((caveat) => (
              <li key={caveat}>{caveat}</li>
            ))}
          </ul>
        </>
      ) : null}

      <h2>What {APP_NAME} does with this</h2>
      <p>
        A league that plays in {name} shows this summary before a session is logged.
        {maxPlayers || maxStake ? (
          <>
            {" "}
            The scoresheet also points it out when a game has
            {maxStake ? ` more than ${formatMoney(maxStake.minor, maxStake.currency)} staked by one player` : ""}
            {maxStake && maxPlayers ? " or" : ""}
            {maxPlayers ? ` more than ${maxPlayers} players` : ""}.
          </>
        ) : null}{" "}
        It is a reminder and nothing more. {APP_NAME} is a scoreboard: no poker is played on
        it and it does not hold or move money. Keeping the game itself within the law is up
        to you and your group.
      </p>
      {rules.pointsOnly ? (
        <p>
          A league can be played for points alone. Choose <strong>Tournaments</strong> when
          you create it and leave the buy-in empty: the leaderboard then runs on finishing
          positions and no money is recorded.
        </p>
      ) : null}
      {rules.guide ? (
        <p>
          We have also written a longer guide: <Link href={rules.guide}>home poker in {name}</Link>.
        </p>
      ) : null}

      {rules.helpline ? (
        <>
          <h2>If it stops being fun</h2>
          <p>
            <strong>{rules.helpline.name}</strong> gives free, confidential help to anyone
            worried about their own or someone else’s gambling: {rules.helpline.detail}. See{" "}
            <a href={rules.helpline.href} rel="noopener">
              {new URL(rules.helpline.href).hostname.replace(/^www\./, "")}
            </a>{" "}
            and our <Link href="/responsible-play">responsible play</Link> page.
          </p>
        </>
      ) : null}

      <h2>Official sources</h2>
      <ul>
        {rules.sources.map((source) => (
          <li key={source.href}>
            <a href={source.href} rel="noopener">
              {source.label}
            </a>
          </li>
        ))}
      </ul>
    </Article>
  );
}
