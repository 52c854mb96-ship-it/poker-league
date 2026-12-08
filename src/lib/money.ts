/**
 * Money is stored as whole minor units (cents, øre) so sums never pick up
 * floating-point rounding errors. The platform only records these numbers.
 */

export const CURRENCIES = [
  ["USD", "US dollar"],
  ["EUR", "Euro"],
  ["GBP", "British pound"],
  ["NOK", "Norwegian krone"],
  ["SEK", "Swedish krona"],
  ["DKK", "Danish krone"],
  ["CHF", "Swiss franc"],
  ["CAD", "Canadian dollar"],
  ["AUD", "Australian dollar"],
  ["NZD", "New Zealand dollar"],
  ["PLN", "Polish złoty"],
  ["CZK", "Czech koruna"],
  ["ISK", "Icelandic króna"],
  ["BRL", "Brazilian real"],
  ["MXN", "Mexican peso"],
  ["INR", "Indian rupee"],
  ["JPY", "Japanese yen"],
  ["ZAR", "South African rand"],
] as const;

export const CURRENCY_CODES: string[] = CURRENCIES.map(([code]) => code);

const digitsCache = new Map<string, number>();

/** Number of decimal places the currency uses (2 for most, 0 for JPY/ISK). */
export function fractionDigits(currency: string): number {
  let digits = digitsCache.get(currency);
  if (digits === undefined) {
    digits =
      new Intl.NumberFormat("en", {
        style: "currency",
        currency,
      }).resolvedOptions().maximumFractionDigits ?? 2;
    digitsCache.set(currency, digits);
  }
  return digits;
}

/**
 * Parses what a person typed ("120", "120.50", "120,5", "1 200") into minor
 * units. Returns null when the text is not a valid non-negative amount.
 */
export function parseAmount(input: string, currency: string): number | null {
  const cleaned = input.replace(/[\s ']/g, "").replace(",", ".");
  if (cleaned === "") return 0;
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const digits = fractionDigits(currency);
  const [whole, fraction = ""] = cleaned.split(".");
  if (fraction.length > digits) return null;
  const minor = Number(whole + fraction.padEnd(digits, "0"));
  if (!Number.isSafeInteger(minor) || minor > 2_000_000_000) return null;
  return minor;
}

/** Minor units back to a plain editable string, e.g. 12050 -> "120.5". */
export function toInputValue(minor: number, currency: string): string {
  const digits = fractionDigits(currency);
  if (digits === 0) return String(minor);
  const value = minor / 10 ** digits;
  return Number.isInteger(value) ? String(value) : value.toFixed(digits);
}

type FormatOptions = { signed?: boolean };

/** Formats minor units for display, e.g. "kr 1,250" or "+$45.50". */
export function formatMoney(
  minor: number,
  currency: string,
  { signed = false }: FormatOptions = {},
): string {
  const digits = fractionDigits(currency);
  const value = minor / 10 ** digits;
  const formatted = new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: Number.isInteger(value) ? 0 : digits,
    maximumFractionDigits: digits,
  }).format(Math.abs(value));
  if (minor < 0) return `−${formatted}`;
  if (signed && minor > 0) return `+${formatted}`;
  return formatted;
}
