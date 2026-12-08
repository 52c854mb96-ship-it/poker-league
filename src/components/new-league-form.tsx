"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { createLeague } from "@/actions/leagues";
import { cn } from "@/lib/cn";
import { countryForTimeZone, countryName, currencyForCountry } from "@/lib/countries";
import { CURRENCIES } from "@/lib/money";
import { rulesFor, rulesHref } from "@/lib/rules";
import { SubmitButton } from "./submit-button";
import { Field, FormMessage, Input, Select } from "./ui";

const FORMATS = [
  {
    value: "cash",
    title: "Cash games",
    body: "Players buy in and cash out. Ranked by total won or lost.",
  },
  {
    value: "tournament",
    title: "Tournaments",
    body: "Play down to one winner. Ranked by points for finishing position.",
  },
] as const;

const subscribeToNothing = () => () => {};

export function NewLeagueForm({ startsOn, endsOn }: { startsOn: string; endsOn: string }) {
  const [state, action] = useActionState(createLeague, null);
  const [format, setFormat] = useState<"cash" | "tournament">("cash");
  // The browser's time zone, read after hydration; the server renders "UTC".
  const timezone = useSyncExternalStore(
    subscribeToNothing,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    () => "UTC",
  );
  const [chosenCurrency, setCurrency] = useState<string | null>(null);
  // Where the device is, read from its time zone. No location prompt needed.
  const country = countryForTimeZone(timezone);
  const currency = chosenCurrency ?? currencyForCountry(country);

  return (
    <form action={action} className="flex flex-col gap-6">
      <Field label="League name" htmlFor="new-league-name">
        <Input
          id="new-league-name"
          name="name"
          placeholder="Thursday Night Poker"
          maxLength={50}
          required
          autoFocus
        />
      </Field>

      <Field
        label="Tagline (optional)"
        htmlFor="new-league-tagline"
        hint="One line under the league name. You can add a picture afterwards."
      >
        <Input
          id="new-league-tagline"
          name="tagline"
          placeholder="Thursdays at Jonas’s. Bring snacks."
          maxLength={80}
        />
      </Field>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-medium">What do you play?</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {FORMATS.map((option) => (
            <label
              key={option.value}
              className={cn(
                "cursor-pointer rounded-xl border p-4 transition-colors",
                format === option.value
                  ? "border-gold bg-gold/[0.07]"
                  : "border-line-strong hover:border-faint",
              )}
            >
              <input
                type="radio"
                name="format"
                value={option.value}
                checked={format === option.value}
                onChange={() => setFormat(option.value)}
                className="sr-only"
              />
              <span className="block font-semibold">{option.title}</span>
              <span className="mt-1 block text-sm leading-snug text-muted">{option.body}</span>
            </label>
          ))}
        </div>
        <p className="text-[13px] leading-snug text-muted">
          A league sticks to one format so the leaderboard stays comparable. You can
          run a second league for the other.
        </p>
      </fieldset>

      <Field
        label="Currency"
        htmlFor="new-league-currency"
        hint={
          format === "cash"
            ? "Used to display wins and losses. No money is handled here."
            : "Used if you record buy-ins and prizes. Points decide the ranking."
        }
      >
        <Select
          id="new-league-currency"
          name="currency"
          value={currency}
          onChange={(event) => setCurrency(event.target.value)}
        >
          {CURRENCIES.map(([code, name]) => (
            <option key={code} value={code}>
              {code} · {name}
            </option>
          ))}
        </Select>
      </Field>

      <fieldset className="flex flex-col gap-3 rounded-xl border border-line p-4">
        <legend className="px-1 text-sm font-medium">First season</legend>
        <Field label="Season name" htmlFor="seasonName">
          <Input id="seasonName" name="seasonName" defaultValue="Season 1" maxLength={40} required />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Starts" htmlFor="startsOn">
            <Input id="startsOn" name="startsOn" type="date" defaultValue={startsOn} required />
          </Field>
          <Field label="Ends" htmlFor="endsOn">
            <Input id="endsOn" name="endsOn" type="date" defaultValue={endsOn} required />
          </Field>
        </div>
        <p className="text-[13px] leading-snug text-muted">
          The season closes by itself after the end date. Dates can be changed later.
        </p>
      </fieldset>

      <input type="hidden" name="timezone" value={timezone} />
      {state && !state.ok ? <FormMessage>{state.error}</FormMessage> : null}
      <SubmitButton pendingLabel="Creating…">Create league</SubmitButton>
      <p className="text-[13px] leading-snug text-muted" data-testid="new-league-country">
        {country ? (
          <>
            Your device says you are in <span className="text-text">{countryName(country)}</span>,
            so the league will show{" "}
            {rulesFor(country) ? "the rules for private games there" : "a reminder to check the rules there"}
            . You can change the country in settings.{" "}
          </>
        ) : null}
        {rulesFor(country)?.pointsOnly ? (
          <>
            A regular league for money is likely not allowed there. For a points-only league,
            choose Tournaments and leave the buy-in empty.{" "}
          </>
        ) : null}
        By creating a league you agree to keep your games within the law that applies where
        you play.{" "}
        <a
          href={rulesHref(country)}
          target="_blank"
          className="text-gold underline underline-offset-2 hover:text-gold-bright"
        >
          {rulesFor(country) ? `Rules in ${countryName(country!)}` : "Local rules"}
        </a>
      </p>
    </form>
  );
}
