/** Working title. Change it here and it updates everywhere. */
export const APP_NAME = "Poker League";
export const APP_TAGLINE = "Your home game, with a scoreboard.";

/** Shown on the about, terms and privacy pages once set. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

/**
 * Who runs the service. Norwegian law expects a website to say who is behind
 * it, so set these before public launch. They are read when the app is built.
 */
export const OPERATOR = {
  name: process.env.NEXT_PUBLIC_OPERATOR_NAME ?? "",
  address: process.env.NEXT_PUBLIC_OPERATOR_ADDRESS ?? "",
  orgNumber: process.env.NEXT_PUBLIC_OPERATOR_ORG_NUMBER ?? "",
};

/** Public address of the site, used for canonical links and the sitemap. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.BETTER_AUTH_URL ??
  (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : "http://localhost:3000")
).replace(/\/$/, "");
