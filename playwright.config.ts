import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgres://poker:poker@localhost:5432/poker_test";

/**
 * End-to-end tests run against a production build and a separate test
 * database, which is wiped before every run. Build first: `npm run build`.
 */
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
