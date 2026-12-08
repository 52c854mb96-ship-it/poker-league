import { expect, test } from "@playwright/test";
import pg from "pg";

const DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgres://poker:poker@localhost:5432/poker_test";

async function query<T extends pg.QueryResultRow>(sql: string, params: unknown[] = []) {
  const client = new pg.Client({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    return (await client.query<T>(sql, params)).rows;
  } finally {
    await client.end();
  }
}

test("a forgotten password can be reset with the emailed link", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Greta");
  await page.getByLabel("Email").fill("greta@example.com");
  await page.getByLabel("Password").fill("first-password-1");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/leagues$/);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill("greta@example.com");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText(/a reset link is on its way/)).toBeVisible();

  // No email service in tests: read the token the link would have carried.
  const [row] = await query<{ identifier: string }>(
    "select identifier from verification where identifier like 'reset-password:%' order by created_at desc limit 1",
  );
  const token = row.identifier.split(":")[1];

  await page.goto(`/reset-password?token=${token}`);
  await page.getByLabel("New password").fill("second-password-2");
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByText("Password updated")).toBeVisible();

  await page.getByLabel("Email").fill("greta@example.com");
  await page.getByLabel("Password").fill("first-password-1");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("do not match an account")).toBeVisible();

  await page.getByLabel("Password").fill("second-password-2");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/leagues$/);
});

test("a season closes by itself after its end date and names a champion", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Hugo");
  await page.getByLabel("Email").fill("hugo@example.com");
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/leagues$/);

  await page.goto("/leagues/new");
  await page.getByLabel("League name").fill("Closing Time");
  await page.getByLabel("Currency").selectOption("USD");
  await page.getByRole("button", { name: "Create league" }).click();
  await expect(page.getByText("Your league is ready")).toBeVisible();
  const leagueId = new URL(page.url()).pathname.split("/")[2];

  await page.goto(`/leagues/${leagueId}/sessions/new`);
  await page.getByRole("button", { name: "Hugo" }).click();
  await page.getByLabel("Guest name").fill("Ivy");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByLabel("Buy-in for Hugo").fill("20");
  await page.getByLabel("Buy-in for Ivy").fill("20");
  await page.getByLabel("Cash-out for Hugo").fill("40");
  await page.getByRole("button", { name: "Save results" }).click();
  await expect(page).toHaveURL(/\/sessions\/[0-9a-f-]{36}$/);

  // Move the season and its session into the past, as if time had gone by.
  await query(
    "update season set starts_on = starts_on - 200, ends_on = current_date - 30 where league_id = $1",
    [leagueId],
  );
  await query("update game set played_on = current_date - 60 where league_id = $1", [leagueId]);

  await page.goto(`/leagues/${leagueId}`);
  await expect(page.getByText(/Season 1 ended/)).toBeVisible();
  await expect(page.getByText(/Final standings/)).toBeVisible();

  await page.goto(`/leagues/${leagueId}/activity`);
  await expect(page.getByText(/Season 1 has finished\. Champion: Hugo \(\+\$20\)/)).toBeVisible();

  await page.goto(`/leagues/${leagueId}/seasons`);
  await expect(page.getByText("Finished")).toBeVisible();
  await expect(page.getByText(/Champion: Hugo/)).toBeVisible();

  // With no running season, logging a session for today is refused clearly.
  await page.goto(`/leagues/${leagueId}/sessions/new`);
  await page.getByRole("button", { name: "Hugo" }).click();
  await page.getByRole("button", { name: /^Ivy/ }).click();
  await page.getByRole("button", { name: "Save results" }).click();
  await expect(page.getByText(/No season covers/)).toBeVisible();
});
