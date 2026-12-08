import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";

const PASSWORD = "correct-horse-battery";

async function signUp(page: Page, name: string, next?: string) {
  await page.goto(next ? `/sign-up?next=${encodeURIComponent(next)}` : "/sign-up");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(`${name.toLowerCase()}@example.com`);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
}

async function newUserPage(browser: Browser) {
  const context = await browser.newContext();
  return context.newPage();
}

async function createLeague(page: Page, name: string, format: "Cash games" | "Tournaments") {
  await page.goto("/leagues/new");
  await page.getByLabel("League name").fill(name);
  await page.getByText(format, { exact: true }).click();
  await page.getByLabel("Currency").selectOption("NOK");
  await page.getByRole("button", { name: "Create league" }).click();
  await expect(page.getByText("Your league is ready")).toBeVisible();
}

/**
 * Next.js keeps the previous page mounted but hidden after a client-side
 * navigation, so assertions that follow one only look at what is on screen.
 */
const visible = (locator: Locator) => locator.filter({ visible: true });

function leagueIdFrom(page: Page): string {
  return new URL(page.url()).pathname.split("/")[2];
}

test.describe.configure({ mode: "serial" });

test.describe("cash league", () => {
  let alice: Page;
  let bob: Page;
  let leagueId: string;
  let inviteCode: string;

  test.beforeAll(async ({ browser }) => {
    alice = await newUserPage(browser);
    bob = await newUserPage(browser);
  });

  test("signed-out visitors are sent to sign in", async ({ page }) => {
    await page.goto("/leagues");
    await expect(page).toHaveURL(/\/sign-in\?next=%2Fleagues/);
  });

  test("the landing page explains the product", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("scoreboard");
    await expect(page.getByRole("link", { name: "Start a league" }).first()).toBeVisible();
  });

  test("a new user can sign up and create a league", async () => {
    await signUp(alice, "Alice");
    await expect(alice).toHaveURL(/\/leagues$/);
    await expect(alice.getByText("You are not in a league yet")).toBeVisible();

    await createLeague(alice, "Thursday Night", "Cash games");
    leagueId = leagueIdFrom(alice);
    const link = await alice.getByText(/\/join\/[A-Z0-9]{8}/).first().innerText();
    inviteCode = link.trim().split("/join/")[1];
    expect(inviteCode).toMatch(/^[A-Z0-9]{8}$/);
    await expect(alice.getByText("No results yet")).toBeVisible();
  });

  test("the scoresheet checks that the table balances", async () => {
    await alice.goto(`/leagues/${leagueId}/sessions/new`);
    await alice.getByLabel("Standard buy-in (optional)").fill("200");
    await alice.getByRole("button", { name: "Alice" }).click();
    for (const guest of ["Bob", "Cara"]) {
      await alice.getByLabel("Guest name").fill(guest);
      await alice.getByRole("button", { name: "Add", exact: true }).click();
    }
    await alice.getByLabel("Cash-out for Alice").fill("450");
    await alice.getByLabel("Cash-out for Bob").fill("100");
    await expect(alice.getByText(/Off by kr\s?50: money left on the table/)).toBeVisible();

    await alice.getByLabel("Cash-out for Bob").fill("150");
    await expect(alice.getByText("The table balances")).toBeVisible();

    await alice.getByRole("button", { name: "Save results" }).click();
    await expect(alice).toHaveURL(/\/sessions\/[0-9a-f-]{36}$/);
    await expect(visible(alice.getByText("The table balances"))).toBeVisible();
  });

  test("the leaderboard ranks by net result", async () => {
    await alice.goto(`/leagues/${leagueId}`);
    const rows = alice.locator("ol > li");
    await expect(rows).toHaveCount(3);
    await expect(rows.nth(0)).toContainText("Alice");
    await expect(rows.nth(0)).toContainText("+kr 250");
    await expect(rows.nth(1)).toContainText("Bob");
    await expect(rows.nth(1)).toContainText("−kr 50");
    await expect(rows.nth(2)).toContainText("Cara");
    await expect(rows.nth(2)).toContainText("−kr 200");
  });

  test("logging the same date again asks before duplicating", async () => {
    await alice.goto(`/leagues/${leagueId}/sessions/new`);
    await alice.getByRole("button", { name: "Alice" }).click();
    await alice.getByRole("button", { name: /^Bob/ }).click();
    await alice.getByRole("button", { name: "Save results" }).click();
    await expect(alice.getByText(/is already logged/)).toBeVisible();
    await expect(alice.getByRole("link", { name: "Open that session" })).toBeVisible();
  });

  test("player stats show totals and a profit chart", async () => {
    await alice.goto(`/leagues/${leagueId}`);
    await alice.locator("ol > li a", { hasText: "Alice" }).click();
    await expect(alice.getByText("1st of 3")).toBeVisible();
    await expect(alice.getByText("Net profit over time")).toBeVisible();
    await expect(alice.locator(".recharts-area-curve")).toBeVisible();
  });

  test("a friend joins through the invite link", async () => {
    await bob.goto(`/join/${inviteCode}`);
    await expect(bob.getByRole("heading", { name: "Thursday Night" })).toBeVisible();
    await bob.getByRole("link", { name: "Create an account to join" }).click();
    await signUp(bob, "Bob", `/join/${inviteCode}`);
    await bob.getByRole("button", { name: "Join as Bob" }).click();
    await expect(bob).toHaveURL(new RegExp(`/leagues/${leagueId}$`));
    await bob.goto(`/leagues/${leagueId}/members`);
    await expect(bob.getByText("2 members")).toBeVisible();
  });

  test("members cannot open admin settings or edit others' sessions", async () => {
    await bob.goto(`/leagues/${leagueId}/settings`);
    await expect(bob.getByText("Admins only")).toBeVisible();
    await bob.goto(`/leagues/${leagueId}/sessions`);
    await bob.locator("ul > li a").first().click();
    await expect(bob.getByRole("link", { name: "Edit" })).toHaveCount(0);
  });

  test("an admin links a guest's history to the member who signed up", async () => {
    await alice.goto(`/leagues/${leagueId}/members`);
    const guestRow = alice
      .locator("section", { hasText: "Guests were added" })
      .locator("li", { hasText: "Bob" });
    await guestRow.getByRole("button", { name: "Manage" }).click();
    await guestRow.getByRole("combobox").selectOption({ label: "Bob" });
    await guestRow.getByRole("button", { name: "Link", exact: true }).click();
    // The guest disappears once their results have moved to the member.
    await expect(guestRow).toHaveCount(0);

    await bob.goto(`/profile`);
    await expect(bob.getByText("1 session played")).toBeVisible();
    await expect(bob.getByText("−kr 50")).toBeVisible();
  });

  test("an open sheet collects lines and counts once finalised", async () => {
    await alice.goto(`/leagues/${leagueId}/sessions/new`);
    await alice.getByRole("button", { name: "Alice" }).click();
    await alice.getByLabel("Buy-in for Alice").fill("100");
    await alice.getByLabel("Cash-out for Alice").fill("0");
    await alice.getByRole("button", { name: "Save as open sheet" }).click();
    await alice.getByRole("button", { name: "This was a second game, log it anyway" }).click();
    await expect(visible(alice.getByText("Open sheet", { exact: true }))).toBeVisible();
    const sheetUrl = alice.url();

    await bob.goto(sheetUrl);
    await bob.getByLabel("Buy-in").fill("100");
    await bob.getByLabel("Cash-out").fill("200");
    await bob.getByRole("button", { name: "Add my line" }).click();
    await expect(bob.getByText("Your line")).toBeVisible();

    // Not counted yet: Bob is still on −50 from the first night.
    await bob.goto(`/leagues/${leagueId}`);
    await expect(bob.locator("ol > li", { hasText: "Bob" })).toContainText("−kr 50");

    await alice.reload();
    await alice.getByRole("button", { name: "Finalise" }).click();
    await alice.getByRole("dialog").getByRole("button", { name: "Finalise" }).click();
    await expect(visible(alice.getByText("Open sheet", { exact: true }))).toHaveCount(0);

    await bob.reload();
    await expect(bob.locator("ol > li", { hasText: "Bob" })).toContainText("+kr 50");
  });

  test("the activity feed records what happened", async () => {
    await alice.goto(`/leagues/${leagueId}/activity`);
    await expect(alice.getByText("Alice created the league")).toBeVisible();
    await expect(alice.getByText("Bob joined the league")).toBeVisible();
    await expect(alice.getByText(/Alice linked guest Bob to Bob/)).toBeVisible();
    await expect(alice.getByText(/Alice finalised the/)).toBeVisible();
  });

  test("people outside the league cannot see it", async ({ browser }) => {
    const mallory = await newUserPage(browser);
    await signUp(mallory, "Mallory");
    await expect(mallory).toHaveURL(/\/leagues$/);
    await mallory.goto(`/leagues/${leagueId}`);
    await expect(mallory).toHaveURL(/\/leagues\?missing=1$/);
    await expect(mallory.getByText("That league is not available")).toBeVisible();
    await expect(mallory.getByText("Thursday Night")).toHaveCount(0);
  });

  test("a member can leave and the admin keeps the history", async () => {
    await bob.goto(`/leagues/${leagueId}/members`);
    await bob.getByRole("button", { name: "Leave league" }).click();
    await bob.getByRole("dialog").getByRole("button", { name: "Leave league" }).click();
    await expect(bob).toHaveURL(/\/leagues$/);

    await alice.goto(`/leagues/${leagueId}?season=all`);
    await expect(alice.locator("ol > li", { hasText: "Bob" })).toContainText("+kr 50");
  });
});

test.describe("tournament league", () => {
  let dana: Page;
  let leagueId: string;

  test.beforeAll(async ({ browser }) => {
    dana = await newUserPage(browser);
    await signUp(dana, "Dana");
    await expect(dana).toHaveURL(/\/leagues$/);
  });

  test("points scale with the number of players", async () => {
    await createLeague(dana, "Sunday Tournament", "Tournaments");
    leagueId = leagueIdFrom(dana);

    await dana.goto(`/leagues/${leagueId}/sessions/new`);
    await dana.getByLabel("Buy-in (optional)").fill("100");
    for (const guest of ["Eli", "Finn"]) {
      await dana.getByLabel("Guest name").fill(guest);
      await dana.getByRole("button", { name: "Add", exact: true }).click();
    }
    await dana.getByRole("button", { name: "Dana" }).click();
    // Dana was added last; move her up to first place.
    await dana.getByRole("button", { name: "Move Dana up" }).click();
    await dana.getByRole("button", { name: "Move Dana up" }).click();
    await dana.getByRole("button", { name: "One more rebuy for Finn" }).click();
    await dana.getByLabel("Prize for Dana").fill("300");
    await dana.getByLabel("Prize for Eli").fill("100");
    await expect(dana.getByText("The table balances")).toBeVisible();
    await dana.getByRole("button", { name: "Save results" }).click();
    await expect(dana).toHaveURL(/\/sessions\/[0-9a-f-]{36}$/);

    await dana.goto(`/leagues/${leagueId}`);
    const rows = dana.locator("ol > li");
    await expect(rows.nth(0)).toContainText("Dana");
    await expect(rows.nth(0)).toContainText("5");
    await expect(rows.nth(1)).toContainText("Eli");
    await expect(rows.nth(1)).toContainText("2");
    await expect(rows.nth(2)).toContainText("Finn");
    await expect(rows.nth(2)).toContainText("1");
  });

  test("an admin can add a second season without overlap", async () => {
    await dana.goto(`/leagues/${leagueId}/seasons`);
    await dana.getByRole("button", { name: "New season" }).click();
    await dana.getByRole("button", { name: "Create season" }).click();
    await expect(dana.getByText("Season 2")).toBeVisible();
    await expect(dana.getByText("Upcoming")).toBeVisible();

    await dana.getByRole("button", { name: "New season" }).click();
    await dana.getByLabel("Starts").fill(new Date().toISOString().slice(0, 10));
    await dana.getByRole("button", { name: "Create season" }).click();
    await expect(dana.getByText(/Seasons cannot overlap/)).toBeVisible();
  });

  test("deleting an account keeps nothing behind for a solo league", async () => {
    await dana.goto("/profile");
    await dana.getByLabel("Confirm with your password").fill(PASSWORD);
    await dana.getByRole("button", { name: "Delete my account" }).click();
    await expect(dana).toHaveURL(/\/$/);
    await dana.goto("/sign-in");
    await dana.getByLabel("Email").fill("dana@example.com");
    await dana.getByLabel("Password").fill(PASSWORD);
    await dana.getByRole("button", { name: "Sign in" }).click();
    await expect(dana.getByText("do not match an account")).toBeVisible();
  });
});
