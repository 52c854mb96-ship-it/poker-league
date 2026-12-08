# Poker League

Private poker leagues for groups of friends. Members log each game night on a
shared scoresheet and the app keeps a season leaderboard, player statistics
and an activity feed.

"Poker League" is a working title. The name lives in `src/lib/brand.ts`.

The app keeps score only. It never accepts, holds or moves money.

## What it does

- **Leagues**: create a private league for cash games or tournaments, pick a
  display currency, invite friends with a link or an 8-character code. Give
  it a picture and a tagline so it feels like your group's own.
- **Seasons**: each league has many seasons with start and end dates. A season
  closes by itself after its end date and its final standings stay available.
- **Shared scoresheet**: one sheet per game night. One person fills in the
  whole table, or saves it as an open sheet so players add their own line.
  For cash games the sheet shows whether buy-ins and cash-outs balance.
- **Guests**: players without an account can be added by name. An admin can
  later move a guest's history to the member who signed up.
- **Leaderboard**: cash leagues rank by net result; tournament leagues rank by
  points that scale with turnout (last place 1 point, one more per place, plus
  2 for the winner; six players gives 8, 5, 4, 3, 2, 1). It shows who moved up
  or down since the last session, the reigning champion, and where you stand.
- **Profile pictures**: optional, shown on leaderboards and scoresheets.
- **Player stats**: sessions, win rate, best and worst night, streak, and a
  chart of net profit over time.
- **Activity feed**: every session, edit, join and season result.
- **Accounts**: email and password, password reset, account deletion.
- **Public guides and tools**: articles on running a home league and three
  calculators (prize payouts, cash-game settle-up, league points), open to
  anyone without an account, with a sitemap for search engines.
- **Rules by country**: a league takes its country from the time zone of the
  device that creates it, with no location prompt. It then shows that
  country's rules for private games before a session is logged, and reminds
  you when a scoresheet passes a limit in them. Checked so far: Norway,
  Sweden, Denmark, the United Kingdom and Germany. Other countries get a
  notice to check locally.
- **Cookie consent**: a banner that only appears when the site has optional
  cookies to ask about. See [docs/COMPLIANCE.md](docs/COMPLIANCE.md).

## Stack

| Layer | Choice |
|---|---|
| App | Next.js 16 (App Router, React 19, TypeScript) |
| Database | PostgreSQL with Drizzle ORM |
| Sign-in | Better Auth (email and password) |
| Styling | Tailwind CSS 4, hand-built components |
| Charts | Recharts |
| Email | Resend (optional, for password reset) |
| Tests | Vitest (unit), Playwright (end to end) |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the pieces fit.

## Run it locally

You need Node.js 22 or newer and a PostgreSQL database.

```bash
npm install
```

```bash
cp .env.example .env
```

Edit `.env`: set `DATABASE_URL` to your database and `BETTER_AUTH_SECRET` to
the output of `openssl rand -base64 32`. Then:

```bash
npm run db:migrate
```

```bash
npm run dev
```

Open http://localhost:3000.

Without `RESEND_API_KEY`, password reset links are printed to the server log
instead of being emailed.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | yes | Signs sessions. Use a long random value and keep it secret |
| `BETTER_AUTH_URL` | in production | Public URL of the app, no trailing slash. On Railway it falls back to the service's public domain |
| `RESEND_API_KEY` | no | Sends password reset emails through Resend |
| `EMAIL_FROM` | no | Sender, for example `Poker League <noreply@yourdomain.com>` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | before launch | Contact address shown on the about, terms and privacy pages |
| `NEXT_PUBLIC_OPERATOR_NAME` | before launch | Who runs the service (a person or company), shown on the same pages |
| `NEXT_PUBLIC_OPERATOR_ADDRESS` | before launch | The operator's postal address |
| `NEXT_PUBLIC_OPERATOR_ORG_NUMBER` | if registered | The operator's organisation number |
| `NEXT_PUBLIC_SITE_URL` | no | Public address for canonical links. Falls back to `BETTER_AUTH_URL` |
| `NEXT_PUBLIC_OPTIONAL_COOKIES` | no | Optional cookie purposes in use, for example `ads`. Empty means necessary cookies only, and no consent banner |

Variables that start with `NEXT_PUBLIC_` are read when the app is built, so
changing one needs a new deploy.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run build:e2e` | Production build with an optional cookie purpose switched on, for the end-to-end tests |
| `npm start` | Applies pending migrations, then starts the production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests |
| `npm run test:e2e` | End-to-end tests (see below) |
| `npm run db:generate` | Creates a migration after `src/db/schema.ts` changes |
| `npm run db:migrate` | Applies pending migrations |

## Tests

Unit tests cover scoring, money parsing and date logic:

```bash
npm test
```

End-to-end tests drive a real browser through sign-up, league creation,
scoresheets, invites, guest linking, seasons, password reset, account
deletion, pictures, the public pages and calculators, and the cookie banner.
They run against a production build and a separate database that is wiped on
every run. The database name must contain `test`. The build for these tests
switches on an optional cookie purpose so the consent banner has something to
ask about.

```bash
createdb poker_test
```

```bash
npm run build:e2e
```

```bash
TEST_DATABASE_URL=postgres://user:password@localhost:5432/poker_test npm run test:e2e
```

## Deploy to Railway

The app needs no Railway config file. Railway detects Next.js, runs
`npm run build`, then `npm start`, which applies database migrations before
the server starts.

1. In Railway, create a project and choose **Deploy from GitHub repo**, then
   pick this repository.
2. Add a **PostgreSQL** database to the same project.
3. On the app service, open **Variables** and add:
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`
   - `BETTER_AUTH_SECRET` = a value from `openssl rand -base64 32`
4. Under **Settings → Networking**, generate a public domain.
5. Under **Settings → Deploy**, set the healthcheck path to `/api/health`.
6. Redeploy. Open the domain and create the first account.

When a custom domain is added, set `BETTER_AUTH_URL` to it
(`https://yourdomain.com`).

### Password reset email

Resend only delivers to other people from a verified sending domain. Until a
custom domain is verified in Resend, reset links reach only the Resend account
owner's own address. Once verified, set `RESEND_API_KEY` and `EMAIL_FROM`.

## Project layout

```
docs/                 Architecture, compliance notes and the handoff
drizzle/              SQL migrations
scripts/              Migration runner; generator for the time zone table
src/actions/          Server actions: every write goes through these
src/app/              Pages and API routes
src/components/       Interface components
src/db/               Schema and database connection
src/lib/              Scoring, money, dates, sign-in, data queries
tests/unit/           Vitest
tests/e2e/            Playwright
```

## Not in the MVP

Planned for later: achievements, challenges and forfeits, Google sign-in and
custom date filters. Income is planned through ads on the public pages once
the operator details and domain are in place; see `docs/HANDOFF.md` for the order of work.

"Poker League" is a working title.

The terms and privacy pages are plain-language drafts and have not been
reviewed by a lawyer.
