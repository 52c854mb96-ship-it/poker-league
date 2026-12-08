import { expect, test } from "@playwright/test";
import { GUIDES, TOOLS } from "../../src/lib/content";

const FRESH = { cookies: [], origins: [] };

test.describe("public pages", () => {
  test("every guide, tool and policy page opens without signing in", async ({ page }) => {
    const pages = [
      ...GUIDES.map((g) => [g.href, g.title]),
      ...TOOLS.map((t) => [t.href, t.title]),
      ["/guides", "Guides"],
      ["/tools", "Tools"],
      ["/local-rules", "Home poker rules by country"],
      ["/about", "About Poker League"],
      ["/responsible-play", "Responsible play"],
      ["/cookies", "Cookies"],
      ["/privacy", "Privacy policy"],
      ["/terms", "Terms of use"],
    ];
    for (const [href, title] of pages) {
      const response = await page.goto(href);
      expect(response?.status(), href).toBe(200);
      await expect(page).toHaveURL(new RegExp(`${href}$`));
      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    }
  });

  test("search engines get a sitemap of public pages and are kept out of leagues", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const entry of [...GUIDES, ...TOOLS]) expect(sitemap).toContain(`${entry.href}</loc>`);
    expect(sitemap).not.toContain("/leagues");

    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /leagues");
    expect(robots).toContain("Sitemap: ");
  });

  test("the payout calculator always pays out exactly the pool", async ({ page }) => {
    await page.goto("/tools/payout-calculator");
    await page.getByLabel("Players").fill("10");
    await page.getByLabel("Buy-in").fill("250");
    await page.getByLabel("Rebuys in total").fill("3");
    await expect(page.getByTestId("prize-pool")).toHaveText("3,250");
    const prizes = await page.locator("ol > li span:last-child").allInnerTexts();
    expect(prizes).toHaveLength(3);
    expect(prizes.map((p) => Number(p.replace(/,/g, ""))).reduce((a, b) => a + b, 0)).toBe(3250);
  });

  test("the settle-up calculator checks the balance and lists who pays whom", async ({ page }) => {
    await page.goto("/tools/settle-up");
    await expect(page.getByText("The table balances", { exact: true })).toBeVisible();
    const transfers = page.getByTestId("transfers").locator("li");
    await expect(transfers).toHaveCount(3);
    await expect(transfers.first()).toContainText("Ben");
    await expect(transfers.first()).toContainText("Ada");
    await expect(transfers.first()).toContainText("200");

    await page.getByLabel("Cashed out by Ben").fill("50");
    await expect(page.getByText(/Off by 50: more was cashed out than bought in/)).toBeVisible();
  });

  test("the points calculator shows the ladder for the table size", async ({ page }) => {
    await page.goto("/tools/points-calculator");
    await page.getByLabel("Players at the table").fill("6");
    const points = await page.locator("ol > li span:last-child").allInnerTexts();
    expect(points).toEqual(["8", "5", "4", "3", "2", "1"]);
  });
});

test.describe("cookie consent", () => {
  test.use({ storageState: FRESH });

  const consentCookie = async (page: import("@playwright/test").Page) =>
    (await page.context().cookies()).find((cookie) => cookie.name === "pl_consent")?.value;

  test("nothing is stored until the visitor answers, and no is as easy as yes", async ({ page }) => {
    await page.goto("/");
    const banner = page.getByRole("region", { name: "Cookie consent" });
    await expect(banner).toBeVisible();
    expect(await page.context().cookies()).toHaveLength(0);

    // The two answers sit side by side and look the same.
    const no = banner.getByRole("button", { name: "Only necessary" });
    const yes = banner.getByRole("button", { name: "Accept all" });
    const [noBox, yesBox] = [await no.boundingBox(), await yes.boundingBox()];
    expect(Math.abs(noBox!.height - yesBox!.height)).toBeLessThan(1);
    expect(Math.abs(noBox!.width - yesBox!.width)).toBeLessThan(2);
    expect(await no.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
      await yes.evaluate((el) => getComputedStyle(el).backgroundColor),
    );

    // Carrying on without answering is not consent.
    await page.goto("/guides");
    await expect(banner).toBeVisible();
    expect(await consentCookie(page)).toBeUndefined();

    await no.click();
    await expect(banner).toHaveCount(0);
    expect(await consentCookie(page)).toMatch(/^v1\.\d{4}-\d{2}-\d{2}\.none$/);

    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Guides" })).toBeVisible();
    await expect(banner).toHaveCount(0);
  });

  test("the choice can be changed at any time from the footer", async ({ page }) => {
    await page.goto("/cookies");
    await page.getByRole("region", { name: "Cookie consent" }).getByRole("button", { name: "Accept all" }).click();
    expect(await consentCookie(page)).toMatch(/\.ads$/);

    await page.getByRole("contentinfo").getByRole("button", { name: "Cookie settings" }).click();
    const dialog = page.getByRole("dialog", { name: "Cookie settings" });
    await expect(dialog).toBeVisible();
    const advertising = dialog.getByRole("switch", { name: /Advertising/ });
    await expect(advertising).toBeChecked();
    await advertising.uncheck();
    await dialog.getByRole("button", { name: "Save my choice" }).click();
    await expect(dialog).toBeHidden();
    expect(await consentCookie(page)).toMatch(/\.none$/);
  });

  test("optional choices start switched off", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("region", { name: "Cookie consent" }).getByRole("button", { name: "Choose" }).click();
    const dialog = page.getByRole("dialog", { name: "Cookie settings" });
    await expect(dialog.getByRole("switch", { name: /Advertising/ })).not.toBeChecked();
  });

  test("signing in sets only the cookies the cookies page lists", async ({ page }) => {
    await page.goto("/sign-up");
    await page.getByRole("region", { name: "Cookie consent" }).getByRole("button", { name: "Only necessary" }).click();
    await page.getByLabel("Name").fill("Quinn");
    await page.getByLabel("Email").fill("quinn@example.com");
    await page.getByLabel("Password").fill("correct-horse-battery");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/leagues$/);

    const names = (await page.context().cookies()).map((cookie) => cookie.name).sort();
    expect(names).toEqual(["better-auth.session_token", "pl_consent"]);
    expect(await page.evaluate(() => window.localStorage.length + window.sessionStorage.length)).toBe(0);
  });
});
