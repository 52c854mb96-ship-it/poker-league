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
  await page.goto("/profile");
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
  await expect(page.getByText(/^Ended /)).toBeVisible();
  await expect(page.getByText(/Final standings/)).toBeVisible();
  await expect(page.getByText("You won it")).toBeVisible();
  await expect(page.getByText("Season 1 champion")).toHaveCount(1);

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

test("a new account always lands on a screen it can use", async ({ page }) => {
  // Arriving with a link to a league this account has no part in used to end
  // on a "nothing here" page. It now leads to the create-or-join screen.
  const stale = "/leagues/11111111-2222-4333-8444-555555555555";
  await page.goto(`/sign-up?next=${encodeURIComponent(stale)}`);
  await page.getByLabel("Name").fill("Nora");
  await page.getByLabel("Email").fill("nora@example.com");
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page).toHaveURL(/\/leagues$/);
  await expect(page.getByRole("heading", { name: "Welcome, Nora" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Create a league" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Join league" })).toBeVisible();
  await expect(page.getByText("Nothing at this address")).toHaveCount(0);

  // Opening that league directly explains itself instead of dead-ending.
  await page.goto(stale);
  await expect(page).toHaveURL(/\/leagues\?missing=1$/);
  await expect(page.getByText("That league is not available")).toBeVisible();
  await expect(page.getByRole("link", { name: "Create a league" })).toBeVisible();
});

const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
const PICTURE = { name: "me.png", mimeType: "image/png", buffer: PIXEL };

/** Opens the file dialog from the given button, retrying until the page is interactive. */
async function choosePicture(
  page: import("@playwright/test").Page,
  button: RegExp,
  file: { name: string; mimeType: string; buffer: Buffer },
) {
  await expect(async () => {
    const chooser = page.waitForEvent("filechooser", { timeout: 2000 });
    await page.getByRole("button", { name: button }).first().click();
    await (await chooser).setFiles(file);
  }).toPass();
}

test("profile and league pictures can be added, shown and removed", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Oda");
  await page.getByLabel("Email").fill("oda@example.com");
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/leagues$/);

  await page.goto("/profile");
  await choosePicture(page, /Add a picture/, PICTURE);
  const headerPicture = page.locator('header img[src^="/api/images/"]');
  await expect(headerPicture).toBeVisible();
  const src = await headerPicture.getAttribute("src");
  const response = await page.request.get(src!);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/jpeg");
  expect(response.headers()["cache-control"]).toContain("immutable");

  // Something that is not a picture is refused with a clear message.
  await choosePicture(page, /Change picture/, {
    name: "notes.png",
    mimeType: "image/png",
    buffer: Buffer.from("this is not a picture"),
  });
  await expect(page.getByText(/could not be read/)).toBeVisible();

  await page.goto("/leagues/new");
  await page.getByLabel("League name").fill("Picture Night");
  await page.getByLabel("Tagline (optional)").fill("Losers do the dishes");
  await page.getByLabel("Currency").selectOption("EUR");
  await page.getByRole("button", { name: "Create league" }).click();
  await expect(page.getByText("Your league is ready")).toBeVisible();
  await expect(page.getByText("Losers do the dishes")).toBeVisible();
  const leagueId = new URL(page.url()).pathname.split("/")[2];

  await page.goto(`/leagues/${leagueId}/settings`);
  await choosePicture(page, /Add a picture/, PICTURE);
  await expect(page.getByRole("button", { name: "Remove" })).toBeVisible();
  await page.goto("/leagues");
  await expect(page.locator('main a img[src^="/api/images/"]')).toBeVisible();

  // The profile picture shows on the leaderboard once Oda has a result.
  await page.goto(`/leagues/${leagueId}/sessions/new`);
  await page.getByRole("button", { name: "Oda" }).click();
  await page.getByLabel("Guest name").fill("Pia");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByLabel("Buy-in for Oda").fill("10");
  await page.getByLabel("Buy-in for Pia").fill("10");
  await page.getByLabel("Cash-out for Oda").fill("20");
  await page.getByRole("button", { name: "Save results" }).click();
  await expect(page).toHaveURL(/\/sessions\/[0-9a-f-]{36}$/);
  await expect(page.getByText("Biggest win of the night")).toBeVisible();
  await page.goto(`/leagues/${leagueId}`);
  await expect(page.getByText("You are in the lead")).toBeVisible();
  await expect(page.locator(`ol > li img[src="${src}"]`)).toBeVisible();

  // Removing it deletes the stored file, not just the reference.
  await page.goto("/profile");
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.locator('header img[src^="/api/images/"]')).toHaveCount(0);
  expect((await page.request.get(src!)).status()).toBe(404);
});
