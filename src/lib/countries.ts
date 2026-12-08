import { ZONES_BY_COUNTRY } from "./time-zone-countries";

/**
 * A league's country comes from the time zone of the device that created it.
 * That needs no location prompt and no IP lookup, and a phone's time zone
 * follows where it actually is. An admin can correct it in settings.
 */
const COUNTRY_BY_ZONE = new Map<string, string>();
for (const [country, zones] of Object.entries(ZONES_BY_COUNTRY)) {
  for (const zone of zones.split(" ")) COUNTRY_BY_ZONE.set(zone, country);
}

/** ISO 3166-1 alpha-2 codes of every country the tz database knows. */
export const COUNTRY_CODES: string[] = Object.keys(ZONES_BY_COUNTRY);

export function isCountryCode(value: string): boolean {
  return value in ZONES_BY_COUNTRY;
}

/** The country a time zone belongs to, or null for UTC and unknown zones. */
export function countryForTimeZone(timeZone: string): string | null {
  return COUNTRY_BY_ZONE.get(timeZone) ?? null;
}

/** Where a league plays: what was stored, else what its time zone says. */
export function leagueCountry(league: { country: string | null; timezone: string }): string | null {
  return league.country ?? countryForTimeZone(league.timezone);
}

let names: Intl.DisplayNames | undefined;

/** The English name of a country, e.g. "NO" gives "Norway". */
export function countryName(code: string): string {
  names ??= new Intl.DisplayNames(["en"], { type: "region" });
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}

/** Every country as [code, name], sorted by name, for a select. */
export function countryOptions(): [string, string][] {
  return COUNTRY_CODES.map((code): [string, string] => [code, countryName(code)]).sort((a, b) =>
    a[1].localeCompare(b[1]),
  );
}

const EURO = "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK BG AD MC SM VA ME XK AX";

const CURRENCY_BY_COUNTRY: Record<string, string> = {
  ...Object.fromEntries(EURO.split(" ").map((code) => [code, "EUR"])),
  US: "USD",
  GB: "GBP",
  JE: "GBP",
  GG: "GBP",
  IM: "GBP",
  NO: "NOK",
  SJ: "NOK",
  SE: "SEK",
  DK: "DKK",
  FO: "DKK",
  GL: "DKK",
  CH: "CHF",
  LI: "CHF",
  CA: "CAD",
  AU: "AUD",
  NZ: "NZD",
  PL: "PLN",
  CZ: "CZK",
  IS: "ISK",
  BR: "BRL",
  MX: "MXN",
  IN: "INR",
  JP: "JPY",
  ZA: "ZAR",
};

/**
 * The currency a new league starts with. Only currencies the app offers are
 * returned; everywhere else falls back to US dollars and can be changed.
 */
export function currencyForCountry(country: string | null): string {
  return (country && CURRENCY_BY_COUNTRY[country]) || "USD";
}
