import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  countryForTimeZone,
  countryName,
  countryOptions,
  currencyForCountry,
  isCountryCode,
  leagueCountry,
} from "@/lib/countries";
import { CURRENCY_CODES } from "@/lib/money";
import { LOCAL_RULES, rulesFor, rulesHref, sheetReminder, uncheckedNotice } from "@/lib/rules";

describe("country from time zone", () => {
  it("reads the country off the device's time zone", () => {
    expect(countryForTimeZone("Europe/Oslo")).toBe("NO");
    expect(countryForTimeZone("Europe/Stockholm")).toBe("SE");
    expect(countryForTimeZone("America/Los_Angeles")).toBe("US");
    expect(countryForTimeZone("Australia/Sydney")).toBe("AU");
  });

  it("understands the older zone names some browsers still report", () => {
    expect(countryForTimeZone("Asia/Calcutta")).toBe("IN");
    expect(countryForTimeZone("Europe/Kiev")).toBe("UA");
  });

  it("gives no country for UTC or nonsense", () => {
    expect(countryForTimeZone("UTC")).toBeNull();
    expect(countryForTimeZone("Etc/GMT+2")).toBeNull();
    expect(countryForTimeZone("Mars/Olympus")).toBeNull();
  });

  it("prefers the country an admin set over the time zone", () => {
    expect(leagueCountry({ country: null, timezone: "Europe/Oslo" })).toBe("NO");
    expect(leagueCountry({ country: "SE", timezone: "Europe/Oslo" })).toBe("SE");
    expect(leagueCountry({ country: null, timezone: "UTC" })).toBeNull();
  });

  it("names countries and offers them all, sorted", () => {
    expect(countryName("NO")).toBe("Norway");
    expect(isCountryCode("NO")).toBe(true);
    expect(isCountryCode("ZZ")).toBe(false);
    const options = countryOptions();
    expect(options.length).toBeGreaterThan(200);
    expect(options.map(([, name]) => name)).toEqual(
      [...options.map(([, name]) => name)].sort((a, b) => a.localeCompare(b)),
    );
  });

  it("starts a league in a currency the app offers", () => {
    expect(currencyForCountry("NO")).toBe("NOK");
    expect(currencyForCountry("DE")).toBe("EUR");
    expect(currencyForCountry("GB")).toBe("GBP");
    expect(currencyForCountry("KE")).toBe("USD");
    expect(currencyForCountry(null)).toBe("USD");
    for (const [code] of countryOptions()) {
      expect(CURRENCY_CODES).toContain(currencyForCountry(code));
    }
  });
});

describe("local rules", () => {
  it("has a complete, sourced entry for every checked country", () => {
    expect(LOCAL_RULES.length).toBeGreaterThan(0);
    const slugs = new Set<string>();
    for (const rules of LOCAL_RULES) {
      expect(isCountryCode(rules.country)).toBe(true);
      expect(rules.slug).toMatch(/^[a-z-]+$/);
      expect(slugs.has(rules.slug)).toBe(false);
      slugs.add(rules.slug);
      expect(rules.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(rules.conditions.length).toBeGreaterThan(0);
      expect(rules.sources.length).toBeGreaterThan(0);
      for (const source of rules.sources) expect(source.href).toMatch(/^https:\/\//);
      if (rules.limits.maxStake) {
        expect(CURRENCY_CODES).toContain(rules.limits.maxStake.currency);
      }
    }
  });

  it("has a public page for every checked country", () => {
    for (const rules of LOCAL_RULES) {
      const page = `src/app/(marketing)/local-rules/${rules.slug}/page.tsx`;
      expect(existsSync(page), page).toBe(true);
    }
  });

  it("steers leagues towards points where a money league is likely not allowed", () => {
    expect(rulesFor("DE")?.pointsOnly).toBe(true);
    expect(rulesFor("NO")?.pointsOnly).toBeFalsy();
  });

  it("does not treat Norway's rules as everyone's", () => {
    expect(rulesFor("NO")?.limits.maxPlayers).toBe(20);
    expect(rulesFor("KE")).toBeNull();
    expect(rulesFor(null)).toBeNull();
    expect(rulesHref("KE")).toBe("/local-rules");
    expect(uncheckedNotice("KE")).toContain("Kenya");
    expect(uncheckedNotice(null)).toContain("your country");
  });

  it("stays quiet inside the Norwegian limits", () => {
    expect(sheetReminder("NO", { currency: "NOK", largestStake: 100_000, players: 20 })).toBeNull();
  });

  it("speaks up past 1,000 kr per player or 20 players in Norway", () => {
    // The currency formatter puts a non-breaking space after "kr".
    expect(sheetReminder("NO", { currency: "NOK", largestStake: 100_100, players: 6 })).toMatch(
      /more than kr\s1,000 staked by one player/,
    );
    expect(sheetReminder("NO", { currency: "NOK", largestStake: 20_000, players: 21 })).toContain(
      "more than 20 players",
    );
  });

  it("goes by the country, not the currency", () => {
    // Kroner in a league that plays somewhere unchecked: nothing to compare.
    expect(sheetReminder("KE", { currency: "NOK", largestStake: 900_000, players: 40 })).toBeNull();
    expect(sheetReminder(null, { currency: "NOK", largestStake: 900_000, players: 40 })).toBeNull();
    // A Norwegian league scored in euros: the stake cannot be compared, the head count can.
    expect(sheetReminder("NO", { currency: "EUR", largestStake: 900_000, players: 6 })).toBeNull();
    expect(sheetReminder("NO", { currency: "EUR", largestStake: 900_000, players: 21 })).toContain(
      "more than 20 players",
    );
  });
});
