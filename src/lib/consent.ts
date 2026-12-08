/**
 * Cookie consent, shared by the banner and anything that needs permission
 * before it stores or reads something on the visitor's device.
 *
 * The site itself only needs one cookie (the sign-in session), which is
 * strictly necessary and needs no consent. Optional purposes are switched on
 * with NEXT_PUBLIC_OPTIONAL_COOKIES, for example "ads". While that is empty
 * there is nothing to ask about, and no banner is shown.
 */
export type OptionalPurpose = "ads" | "analytics";

export const PURPOSES: Record<OptionalPurpose, { title: string; body: string }> = {
  ads: {
    title: "Advertising",
    body: "Lets our advertising partner store cookies to show and measure ads on the public pages. Ads are never shown inside your leagues.",
  },
  analytics: {
    title: "Statistics",
    body: "Lets us count visits and see which pages are used, so we can improve the site.",
  },
};

export const OPTIONAL_PURPOSES: OptionalPurpose[] = (process.env.NEXT_PUBLIC_OPTIONAL_COOKIES ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter((value): value is OptionalPurpose => value in PURPOSES);

export const CONSENT_COOKIE = "pl_consent";
/** Bump when the purposes change, so everyone is asked again. */
export const CONSENT_VERSION = 1;
/** The choice is remembered for six months, then asked again. */
export const CONSENT_MAX_AGE_DAYS = 180;

export type Consent = Partial<Record<OptionalPurpose, boolean>>;

export function serializeConsent(consent: Consent, now: Date = new Date()): string {
  const granted = OPTIONAL_PURPOSES.filter((purpose) => consent[purpose]).join("+");
  return `v${CONSENT_VERSION}.${now.toISOString().slice(0, 10)}.${granted || "none"}`;
}

/** Returns null when no valid, current choice is stored. */
export function parseConsent(raw: string | null | undefined): Consent | null {
  if (!raw) return null;
  const [version, date, granted] = raw.split(".");
  if (version !== `v${CONSENT_VERSION}` || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") || !granted) {
    return null;
  }
  const allowed = granted.split("+");
  return Object.fromEntries(OPTIONAL_PURPOSES.map((purpose) => [purpose, allowed.includes(purpose)]));
}

export function readCookie(source: string, name: string): string | null {
  for (const part of source.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

/** Fired on window to open the cookie settings from anywhere. */
export const OPEN_SETTINGS_EVENT = "pl:cookie-settings";
/** Fired on window whenever the stored choice changes. */
export const CONSENT_CHANGED_EVENT = "pl:consent-changed";
