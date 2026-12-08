# Handoff

Written on 8 December 2026 at the end of the build sessions. Read this first
when work resumes. Update or delete it once the points below are settled.

## Where things stand

- Everything built so far is on `main` and deploys to Railway by itself when
  `main` changes. `npm start` applies pending database migrations first.
- The product works end to end: accounts, private leagues, seasons, shared
  scoresheets, leaderboards, stats, pictures, public guides and tools, a
  cookie banner that stays dormant until ads are switched on, and rules shown
  per country.
- 45 unit tests and 36 end-to-end tests pass.
- The site has no ads, no custom domain and no published operator details
  yet. All three wait on the steps below.

## What we are waiting for

The owner sent an enquiry to Lotteritilsynet (the Norwegian gambling
regulator) at postmottak@lottstift.no on 8 December 2026 at 21:54. The text
as sent is in [lotteritilsynet-henvendelse.md](lotteritilsynet-henvendelse.md).
They state a processing time of up to one month, so expect an answer by early
January 2027, and they give guidance, not binding rulings.

The owner will bring their answer to a new session. Until then, nothing is
blocked technically, but the name, the operator details, the domain and the
marketing all wait for it.

## A friend test may come first

The owner plans to try the site with their own group of friends while
waiting, and may bring feedback to implement before the regulator answers.
That work does not depend on the answer. Handle it like any other change:
feature branch, tests, report, merge when the owner says so.

One thing friends may run into: password-reset email only reaches the Resend
account owner until a sending domain is verified, so a friend who forgets
their password cannot reset it yet.

## When the answer arrives

Ask the owner to paste the full reply, then go through it question by
question. The numbers match the letter.

1. **Helping to offer gambling (pengespilloven § 4).**
   - Fine: no change.
   - A problem: discuss options with the owner before building anything. The
     realistic ones are a points-only mode for Norwegian leagues (no amounts
     recorded), or not offering the service to leagues in Norway.
2. **"Digital platform" (§ 22).** Same handling as question 1. If they object
   to recording amounts specifically, a points-only mode answers it.
3. **Paid helper.** If ad income is the issue, the choice is between no ads
   in Norway and a different income model. That is the owner's decision.
4. **"Professional character" and recurring leagues.** Update the Norway
   entry in `src/lib/rules.ts` (conditions and caveats), the guide at
   `src/app/(marketing)/guides/home-poker-in-norway/page.tsx`, and
   `docs/COMPLIANCE.md`. If they say season prizes matter, say so in the
   guide. The app has no season prize pool feature, so nothing needs removing.
5. **Marketing and the name.** "Poker League" is only a working title. The
   final name is chosen after, and based on, this answer. Renaming touches
   `src/lib/brand.ts` (`APP_NAME`, `APP_TAGLINE`), the logo mark in
   `src/components/ui.tsx`, and any wording they ask to change.
6. **Anything else they raise.** The letter asks this as a closing sentence,
   not as a numbered question. Record it in `docs/COMPLIANCE.md` with the
   date of the reply.

Whatever they say, record the answer and its date in `docs/COMPLIANCE.md`
under "Open questions", and set a new `checked` date on the Norway entry.

## After that, in this order

1. **Name.** Agree it with the owner, then rename (see point 5 above).
2. **Operator details.** The service is to be run through a Norwegian AS
   that the owner has. The owner has not shared its details, and the letter
   to Lotteritilsynet does not name it. When the owner provides them, set
   these on Railway and redeploy:
   `NEXT_PUBLIC_OPERATOR_NAME`, `NEXT_PUBLIC_OPERATOR_ADDRESS`,
   `NEXT_PUBLIC_OPERATOR_ORG_NUMBER`, `NEXT_PUBLIC_CONTACT_EMAIL`.
   They fill in `/about`, `/terms` and `/privacy`.
3. **Domain.** Buying one costs money and needs the owner's explicit
   approval. Then: point it at Railway, set `NEXT_PUBLIC_SITE_URL` and
   `BETTER_AUTH_URL`, and verify the domain in Resend so password-reset email
   reaches everyone (`RESEND_API_KEY`, `EMAIL_FROM`).
4. **Data processing agreements.** The owner accepts Railway's and Resend's.
   Neither company's EU-US Data Privacy Framework status has been checked.
5. **Ads.** Use Google's own certified consent message for the ads, not the
   site's banner, or Google will only serve non-personalised ads in the EEA.
   Ads go on public pages only, never inside leagues. Block the gambling
   categories in AdSense; the letter to Lotteritilsynet promises this.
   `docs/COMPLIANCE.md` has the two ways to switch ads on.
6. **Promotion.** The owner plans AI-generated videos on social media. The
   marketing section of `docs/COMPLIANCE.md` covers labelling.

## Decisions made without the owner's confirmation

The owner invited questions before the country work, and these were decided
on judgement instead. They were reported and not objected to, but confirm
them when convenient:

- The country comes from the device's time zone, not from an IP lookup.
- Five countries are checked: Norway, Sweden, Denmark, the United Kingdom and
  Germany. The United States is left as "check locally" because rules differ
  by state.
- A scoresheet past a local limit shows a reminder and still saves.
- Leagues in unchecked countries can record money, with a notice.

## Known gaps

- **Germany.** The app advises points-only play, but a German league can
  still be created as a cash-game league and record money. Decide whether to
  block that.
- **The site's own legal position outside Norway** has not been researched:
  "promotion" in Sweden, "providing facilities" in Germany and Great Britain.
  It matters once the site is marketed there.
- **Laws to re-read** are listed in `docs/COMPLIANCE.md` under "Things to
  re-check". Two have dates: a Danish amendment from 1 January 2027, and the
  Norwegian regulation's September 2026 amendment, which was not looked into.
- **Old branches** `claude/feedback-round-1`, `claude/content-and-consent`
  and `claude/country-rules` are fully merged and can be deleted on GitHub.

## How the owner likes to work

- Spec first for anything large, then build in phases with tests.
- Work on a feature branch, push it, report, and merge to `main` only when
  the owner says so.
- No purchases, subscriptions or other costs without explicit approval.
- When something needs a manual step or a permission, say exactly what.
- Plain English. Analogies help when explaining something new.

## Practical notes for working in the repo

- Read `AGENTS.md`: this Next.js version differs from older ones, and its
  docs are in `node_modules/next/dist/docs/`.
- Run `npx next typegen` before `npm run typecheck`.
- End-to-end tests need a running Postgres with a `poker_test` database and a
  fresh `npm run build:e2e`. Stop any running `next start` first.
- Pages that read `params` belong inside `<Suspense>`. The country pages are
  separate static routes for that reason; see `docs/ARCHITECTURE.md`.
- To add a country: `docs/ARCHITECTURE.md`, "Country and local rules".
