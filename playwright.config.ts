import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgres://poker:poker@localhost:5432/poker_test";

/**
 * End-to-end tests run against a production build and a separate test
 * database, which is wiped before every run. Build first with
 * `npm run build:e2e`, which switches on an optional cookie purpose so the
 * consent banner can be tested.
 *
 * Every test starts as a visitor who has already answered the banner (with
 * "only necessary"), so it does not sit on top of the pages under test. The
 * consent tests start from a clean browser instead.
 */
export const ANSWERED_CONSENT = {
  cookies: [
    {
      name: "pl_consent",
      value: "v1.2026-12-01.none",
      domain: "localhost",
      path: "/",
      expires: -1,
      httpOnly: false,
      secure: false,
      sameSite: "Lax" as const,
    },
  ],
  origins: [],
};

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  globalSetup: "./tests/e2e/global-setup.ts",
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices["Pixel 7"],
    storageState: ANSWERED_CONSENT,
  },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      DATABASE_URL,
      BETTER_AUTH_URL: `http://localhost:${PORT}`,
      BETTER_AUTH_SECRET: "e2e-only-secret-not-used-anywhere-else",
      DISABLE_RATE_LIMIT: "1",
    },
  },
});
