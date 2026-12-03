import { expect, test, type Locator, type Page } from "@playwright/test";
import { open } from "./ready.ts";

/*
 * The site nav on /pixelslash from lg, script on: the top bar holds the brand and the theme toggle
 * only, and every group sits in the rail named Site, PixelSlash open on its Overview. Another group
 * opens from its summary. How the rail looks stays the visual check's (pixelslash.config.ts).
 */

/** The groups in the site nav, in order: the suite's own pages, then each tool's. */
const GROUPS = ["slashslash.build", "OmniSlash", "UISlash", "TaskSlash", "FlakeSlash", "PixelSlash", "ToggleSlash"];
/** A group's summary, which reads its name alone. */
const SUMMARY = new RegExp(`^(${GROUPS.map((name) => name.replace(".", "\\.")).join("|")})$`);
const PIXELSLASH_PAGES = ["Overview", "How it works", "Compare", "Pricing", "Docs"];

/** Every element `locator` matches is visible. */
async function allVisible(locator: Locator): Promise<void> {
  await Promise.all((await locator.all()).map(async (each) => expect(each).toBeVisible()));
}

/** The banner holds the brand and the toggle only, and the rail shows every group with PixelSlash open on Overview. */
async function expectRail(page: Page): Promise<void> {
  const banner = page.getByRole("banner");
  await expect(banner.getByRole("link")).toHaveCount(1);
  await expect(banner.getByRole("link")).toHaveAttribute("href", "/");
  await expect(banner.getByRole("button", { name: /^Switch to/ })).toBeVisible();
  await expect(banner.getByRole("navigation")).toHaveCount(0);
  await expect(banner.getByRole("button", { name: /menu/i })).toBeHidden();
  const rail = page.getByRole("complementary", { name: "Site" });
  await expect(rail).toBeVisible();
  await expect(rail.getByText(SUMMARY)).toHaveText(GROUPS);
  const pages = rail.getByRole("navigation", { name: "PixelSlash" }).getByRole("link");
  await expect(pages).toHaveText(PIXELSLASH_PAGES);
  await allVisible(pages);
  await expect(pages.filter({ hasText: "Overview" })).toHaveAttribute("aria-current", "page");
}

for (const width of [1024, 1280, 1440] as const) {
  for (const theme of ["light", "dark"] as const) {
    test(`the rail on /pixelslash holds every group at ${width} in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await open(page, "/pixelslash");
      await expectRail(page);
      const rail = page.getByRole("complementary", { name: "Site" });
      const flakeslash = rail.getByRole("navigation", { name: "FlakeSlash" }).getByRole("link");
      await expect(flakeslash.first()).toBeHidden();
      await rail.getByText("FlakeSlash", { exact: true }).click();
      await expect(flakeslash).toHaveCount(2);
      await allVisible(flakeslash);
    });
  }
}
