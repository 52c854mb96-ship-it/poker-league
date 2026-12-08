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
| `league` | Name, format (cash or tournament), currency, time zone, invite code |
| `league_player` | A person's identity inside one league |
| `season` | Name, start date, end date |
| `game` | One game night: the scoresheet |
| `game_result` | One player's line on a scoresheet |
| `activity` | The league's feed |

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
