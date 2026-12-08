import { expect, test, type Locator, type Page } from "@playwright/test";
import { countryName } from "@/lib/countries";
import { LOCAL_RULES } from "@/lib/rules";

const PASSWORD = "correct-horse-battery";

async function signUp(page: Page, name: string) {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(`${name.toLowerCase()}@example.com`);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/leagues$/);
}

async function createLeague(page: Page, name: string): Promise<string> {
  await page.getByLabel("League name").fill(name);
  await page.getByRole("button", { name: "Create league" }).click();
  await expect(page.getByText("Your league is ready")).toBeVisible();
  return new URL(page.url()).pathname.split("/")[2];
}

/** Next.js keeps the previous page mounted but hidden after a navigation. */
const visible = (locator: Locator) => locator.filter({ visible: true });

test.describe("a league created on a device in Norway", () => {
  test.use({ timezoneId: "Europe/Oslo" });

  test("gets Norway's rules without anyone being asked where they are", async ({ page }) => {
    await signUp(page, "Ingrid");
    await page.goto("/leagues/new");
    await expect(page.getByTestId("new-league-country")).toContainText("Norway");
    await expect(page.getByTestId("new-league-country")).toContainText(
      "keep your games within the law that applies where you play",
    );
    await expect(page.getByLabel("Currency")).toHaveValue("NOK");
    const leagueId = await createLeague(page, "Oslo Thursdays");

    // The rules are there before a session is logged, folded away.
    await page.goto(`/leagues/${leagueId}/sessions/new`);
    const note = page.getByText("Playing for money in Norway: the rules");
    await expect(note).toBeVisible();
    await expect(page.getByText("At most 20 players in one gathering")).toBeHidden();
    await note.click();
    await expect(page.getByText(/At most 20 players in one gathering/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Details and sources" })).toHaveAttribute(
      "href",
      "/local-rules/norway",
    );

    // Past the Norwegian stake limit the sheet says so, and still saves.
    await page.getByRole("button", { name: "Ingrid" }).click();
    await page.getByLabel("Guest name").fill("Ola");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await page.getByLabel("Buy-in for Ingrid").fill("1000");
    await page.getByLabel("Buy-in for Ola").fill("1000");
    await expect(page.getByText(/In Norway, private poker for money is only allowed/)).toBeHidden();
    await page.getByLabel("Buy-in for Ola").fill("1200");
    await expect(page.getByText(/In Norway, private poker for money is only allowed/)).toBeVisible();
    await expect(page.getByRole("link", { name: "See the rules" })).toHaveAttribute(
      "href",
      "/local-rules/norway",
    );

    // An admin can correct the country. Another country's league is not
    // held to Norway's numbers, even when it keeps score in kroner.
    await page.goto(`/leagues/${leagueId}/settings`);
    await expect(page.getByLabel("Where you play")).toHaveValue("NO");
    await page.getByLabel("Where you play").selectOption("KE");
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByText("Settings saved.")).toBeVisible();

    await page.goto(`/leagues/${leagueId}/sessions/new`);
    await expect(page.getByText("Playing for money: check your local rules")).toBeVisible();
    await page.getByText("Playing for money: check your local rules").click();
    await expect(page.getByText(/We have not checked the rules for Kenya/)).toBeVisible();
    await page.getByRole("button", { name: "Ingrid" }).click();
    await page.getByLabel("Buy-in for Ingrid").fill("5000");
    await expect(page.getByText(/private poker for money is only allowed/)).toBeHidden();
  });
});

test.describe("a league created somewhere we have not checked", () => {
  test.use({ timezoneId: "Africa/Nairobi" });

  test("is told to check the local rules, and the invite says where it plays", async ({ page, browser }) => {
    await signUp(page, "Kamau");
    await page.goto("/leagues/new");
    await expect(page.getByTestId("new-league-country")).toContainText("Kenya");
    await expect(page.getByTestId("new-league-country")).toContainText("a reminder to check the rules there");
    await expect(page.getByLabel("Currency")).toHaveValue("USD");
    await createLeague(page, "Nairobi Nights");
    const link = await page.getByText(/\/join\/[A-Z0-9]{8}/).first().innerText();

    // Whoever opens the invite is asked to follow the law where the league plays.
    const friend = await (await browser.newContext()).newPage();
    await friend.goto(`/join/${link.trim().split("/join/")[1]}`);
    await expect(friend.getByText(/By joining you agree to keep your games within the law/)).toBeVisible();
    await expect(friend.getByText("Kenya")).toBeVisible();
    await expect(friend.getByRole("link", { name: "Local rules" })).toHaveAttribute("href", "/local-rules");
    await friend.context().close();
  });
});

test.describe("a league created where a money league is likely not allowed", () => {
  test.use({ timezoneId: "Europe/Berlin" });

  test("is steered towards playing for points", async ({ page }) => {
    await signUp(page, "Lena");
    await page.goto("/leagues/new");
    await expect(page.getByTestId("new-league-country")).toContainText("Germany");
    await expect(page.getByTestId("new-league-country")).toContainText("choose Tournaments and leave the buy-in empty");
    await expect(page.getByLabel("Currency")).toHaveValue("EUR");
    const leagueId = await createLeague(page, "Berliner Runde");

    // The rules are open, not folded away.
    await page.goto(`/leagues/${leagueId}/sessions/new`);
    await expect(page.getByText("Playing for money in Germany: read this first")).toBeVisible();
    await expect(page.getByText(/Games in clubs or closed groups that gamble habitually count as public/)).toBeVisible();
    await expect(page.getByText(/To keep score without money/)).toBeVisible();
  });
});

test.describe("rules by country", () => {
  test("every checked country has a public page with its sources", async ({ page }) => {
    await page.goto("/local-rules");
    await expect(page.getByRole("heading", { level: 1, name: "Home poker rules by country" })).toBeVisible();

    for (const rules of LOCAL_RULES) {
      const name = countryName(rules.country);
      await expect(page.getByRole("link", { name: new RegExp(`^${name}`) })).toBeVisible();
    }
    for (const rules of LOCAL_RULES) {
      const response = await page.goto(`/local-rules/${rules.slug}`);
      expect(response?.status(), rules.slug).toBe(200);
      await expect(
        visible(page.getByRole("heading", { level: 1, name: `Home poker rules in ${countryName(rules.country)}` })),
      ).toBeVisible();
      await expect(visible(page.getByRole("heading", { name: "Official sources" }))).toBeVisible();
      await expect(visible(page.getByRole("link", { name: rules.sources[0].label }))).toHaveAttribute(
        "href",
        rules.sources[0].href,
      );
    }
  });

  test("a country we have not checked has no page of its own", async ({ page }) => {
    const response = await page.goto("/local-rules/atlantis");
    expect(response?.status()).toBe(404);
  });

  test("sign-up asks people to follow the law where they play", async ({ page }) => {
    await page.goto("/sign-up");
    await expect(page.getByRole("link", { name: "the law where you play" })).toHaveAttribute(
      "href",
      "/local-rules",
    );
  });
});
