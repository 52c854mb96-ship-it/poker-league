import Link from "next/link";
import { ChevronDown, Scale } from "lucide-react";
import { countryName } from "@/lib/countries";
import { rulesFor, rulesHref, uncheckedNotice } from "@/lib/rules";

/**
 * The local rules for the country a league plays in, folded away above the
 * scoresheet. Countries we have not checked get a plain notice instead.
 */
export function LocalRulesNote({ country }: { country: string | null }) {
  const rules = rulesFor(country);
  return (
    <details open={rules?.pointsOnly} className="group rounded-card border border-line bg-surface/60 text-[14px] leading-snug">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <Scale aria-hidden className="size-4 shrink-0 text-gold" />
        <span className="flex-1 font-medium">
          {rules
            ? `Playing for money in ${countryName(rules.country)}: ${rules.pointsOnly ? "read this first" : "the rules"}`
            : "Playing for money: check your local rules"}
        </span>
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="flex flex-col gap-3 border-t border-line px-4 py-3.5 text-muted">
        {rules ? (
          <>
            <p className="text-text">{rules.summary}</p>
            <ul className="flex flex-col gap-1.5">
              {rules.conditions.map((condition) => (
                <li key={condition} className="ml-4 list-disc">
                  {condition}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>{uncheckedNotice(country)}</p>
        )}
        {rules?.pointsOnly ? (
          <p className="text-text">
            To keep score without money, leave the buy-in empty in a tournament league. A
            cash-game league always records money.
          </p>
        ) : null}
        <p>
          Following the law where you play is up to you and your group. A game for points
          only is not gambling.{" "}
          <Link
            href={rulesHref(country)}
            target="_blank"
            className="text-gold underline underline-offset-2 hover:text-gold-bright"
          >
            {rules ? "Details and sources" : "Countries we have checked"}
          </Link>
        </p>
      </div>
    </details>
  );
}

/** The line under a create or join button that asks people to follow the law. */
export function FollowTheLaw({ country, verb }: { country: string | null; verb: string }) {
  const rules = rulesFor(country);
  return (
    <p className="text-[13px] leading-snug text-muted">
      By {verb} you agree to keep your games within the law that applies where you play
      {country ? (
        <>
          . This league plays in <span className="text-text">{countryName(country)}</span>
        </>
      ) : null}
      .{" "}
      <Link
        href={rulesHref(country)}
        target="_blank"
        className="text-gold underline underline-offset-2 hover:text-gold-bright"
      >
        {rules ? `Rules in ${countryName(rules.country)}` : "Local rules"}
      </Link>
    </p>
  );
}
