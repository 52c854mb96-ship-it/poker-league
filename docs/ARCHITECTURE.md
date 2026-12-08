# Architecture

## Overview

One Next.js application serves the pages, runs the server-side logic and talks
to PostgreSQL. It keeps no state in memory, so it can run as several identical
copies behind a load balancer.

```
Browser ──> Next.js (pages, server actions, /api/auth) ──> PostgreSQL
                         └──> Resend (password reset email, optional)
```

## Data model

| Table | Holds |
|---|---|
| `user`, `session`, `account`, `verification`, `rate_limit` | Accounts and sign-in, managed by Better Auth |
| `league` | Name, tagline, picture, format (cash or tournament), currency, time zone, invite code |
| `league_player` | A person's identity inside one league |
| `season` | Name, start date, end date |
| `game` | One game night: the scoresheet |
| `game_result` | One player's line on a scoresheet |
| `activity` | The league's feed |
| `image` | Profile and league pictures (bytes and content type) |

### Why results point at `league_player`, not `user`

A `league_player` row exists for every person who appears in a league, whether
or not they have an account. That one decision covers four cases:

- **Guests** are players with no `user_id`.
- **Linking a guest** to a member moves the guest's results to the member's
  player row.
- **Leaving a league** marks the player as `left`. Their results stay, and
  rejoining reactivates the same row.
- **Deleting an account** clears `user_id` and renames the player to
  "Deleted player", so other members' standings do not change.

### Money

Amounts are stored as whole minor units (cents, øre) in integer columns, so
sums never pick up rounding errors. `src/lib/money.ts` converts between what
people type and what is stored. A league's currency is a display setting.

### Stored net and points

Each `game_result` stores its computed `net` and `points`. A leaderboard is
then a single `SUM ... GROUP BY`, and the rules live in one place
(`src/lib/scoring.ts`). The cost is that a scoresheet's lines are recomputed
whenever it is saved, which `src/actions/games.ts` does.

Only scoresheets with status `final` count. An `open` sheet accepts lines from
members and is excluded from every leaderboard and statistic until finalised.

## Seasons

A season is active between its start and end dates, in the league's time zone.
Nothing has to run when a season ends: the dates decide. The first time anyone
opens the league afterwards, `closeEndedSeasons` in
`src/lib/data/leagues.ts` stamps the season as closed and writes the "season
finished" entry to the feed. Seasons in one league may not overlap, so every
date belongs to at most one season.

## Permissions

| Action | Who |
|---|---|
| View anything in a league | Active members |
| Start a session | Any member, or admins only (league setting) |
| Add own line to an open sheet | Any member |
| Edit, finalise or delete a session | Its creator or an admin |
| Change results of a finished season | Admins |
| Manage members, seasons, settings | Admins |

Pages hide controls people may not use, but the real checks are in
`src/actions/`. Every action re-reads the session and the membership from the
database (`getActionContext`) before changing anything. `src/proxy.ts` only
redirects visitors without a session cookie; it is a convenience, not a guard.

## Rendering

The app uses Next.js Cache Components. Each page is a static shell that
streams its signed-in content inside a `<Suspense>` boundary. Nothing
user-specific is cached on the server.

## Pictures

Profile and league pictures are cropped to a square and shrunk to 384 px in
the browser, so an upload is a few tens of kilobytes whatever the camera
produced. The server accepts JPEG, PNG or WebP up to 400 KB and decides the
type from the file's first bytes, not its name. Pictures live in the `image`
table and are served by `/api/images/[id]`. A picture never changes once
stored (a new upload gets a new random id and the old row is deleted), so the
route tells browsers to cache it for good. `user.image` and `league.image`
hold the picture's path.

Storing pictures in PostgreSQL keeps the app to one service and one backup.
If the table ever grows past a few gigabytes, move the bytes to object
storage and keep the same route.

## Navigating after sign-in

Signing in, signing up, signing out and deleting an account end with a full
page load rather than a client-side navigation, so no page rendered for the
previous identity stays in the browser. A new account is only ever sent to an
invite, the new-league form or the welcome screen. Opening a league you are
not a member of redirects to your leagues with an explanation.

## Public pages

Guides, tools and policy pages live in `src/app/(marketing)` and are fully
static. `src/lib/content.ts` lists the guides and tools once; menus, index
pages, the footer and `/sitemap.xml` all read from it. The calculators run in
the browser and share their arithmetic with unit-tested modules in `src/lib`
(`payouts.ts`, `settle.ts`, `scoring.ts`). `/robots.txt` keeps search engines
out of the signed-in app.

## Country and local rules

A league has a `country` (ISO 3166-1 code). `createLeague` derives it from the
time zone the creator's browser reports, using `countryForTimeZone` in
`src/lib/countries.ts`; the lookup table in `src/lib/time-zone-countries.ts`
is generated from the tz database by
`scripts/generate-time-zone-countries.mjs`. Admins can change it in settings,
and leagues without a stored country fall back to their time zone
(`leagueCountry`). `LeagueContext.country` carries the result.

`src/lib/rules.ts` holds one entry per country whose rules have been read
from official sources: a summary, conditions, caveats, numeric limits where
the law has them, a helpline and the sources. Everything that depends on the
country reads from there: the folded note above the scoresheet
(`LocalRulesNote`), the scoresheet reminder (`sheetReminder`), the line under
the create and join buttons (`FollowTheLaw`), the helpline list on
`/responsible-play`, and the public pages under `/local-rules`. A country
without an entry gets a general notice.

To add a country: add an entry to `RULES`, add a page folder under
`src/app/(marketing)/local-rules/<slug>` (copy an existing one; a unit test
fails if it is missing), and record the sources in `docs/COMPLIANCE.md`. The
country pages are separate static routes rather than one dynamic route
because a single dynamic route that read `params` outside `<Suspense>`
returned 500 under Cache Components partway through the full end-to-end run,
though not when its tests ran alone.

## Cookie consent

`src/lib/consent.ts` and `src/components/consent.tsx`. The only cookie the
app itself needs is the sign-in session, which is strictly necessary. Optional
purposes are declared in `NEXT_PUBLIC_OPTIONAL_COOKIES`. While that is empty
no banner is shown, which is what the Norwegian regulator asks for when a
site has nothing to request consent for.

When a purpose is declared, the banner appears until the visitor answers.
Nothing optional may run before that: wrap it in `<IfConsented purpose="…">`
or check `useConsent()`. The answer is kept in the `pl_consent` cookie for
180 days. "Cookie settings" in every footer reopens the choice. The reasons
behind each behaviour are in [COMPLIANCE.md](COMPLIANCE.md).

## Sign-in

Better Auth stores accounts and sessions in PostgreSQL and serves its
endpoints from `/api/auth`. Passwords are hashed by the library. Sign-in,
sign-up and password reset requests are rate limited in production, with
counters stored in the database so the limit holds across several app copies.

## Scaling notes

- The app is stateless; add replicas as load grows.
- Migrations run on start. With several replicas starting at once, move the
  migration to a single pre-deploy step so two copies never migrate together.
- Leaderboards are computed on request from indexed tables. If a league ever
  grows large enough for that to be slow, cache standings per season and
  refresh them when a scoresheet is saved.
