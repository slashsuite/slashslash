import { expect, type Locator, type Page } from "@playwright/test";

// What the site nav specs share: the groups in order, how a summary reads, and the rail's check.

/** The groups in the site nav, in order: the suite's own pages, then each tool's. */
export const GROUPS = ["slashslash.build", "OmniSlash", "UISlash", "TaskSlash", "FlakeSlash", "PixelSlash", "ToggleSlash"];
/** A group's summary, which reads its name alone. */
export const SUMMARY = new RegExp(`^(${GROUPS.map((name) => name.replace(".", "\\.")).join("|")})$`);
export const PIXELSLASH_PAGES = ["Overview", "How it works", "Compare", "Pricing", "Docs"];

/** Every element `locator` matches is visible. */
export async function allVisible(locator: Locator): Promise<void> {
  await Promise.all((await locator.all()).map(async (each) => expect(each).toBeVisible()));
}

/** The banner holds the brand and the toggle only, and the rail shows every group with PixelSlash open on Overview. */
export async function expectRail(page: Page): Promise<void> {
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
