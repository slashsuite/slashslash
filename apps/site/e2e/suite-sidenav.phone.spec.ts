import { expect, test, type Locator } from "@playwright/test";

/*
 * The site nav on a phone with script off: the Menu opens with Enter as a native popover and holds
 * every group, PixelSlash open on Pricing; another group opens from its summary; and the page never
 * scrolls sideways. With script off, html[data-hydrated] is never set, so this spec skips ready.ts and
 * goes to the page directly.
 */

test.use({ javaScriptEnabled: false });

/** The groups in the site nav, in order: the suite's own pages, then each tool's. */
const GROUPS = ["slashslash.build", "OmniSlash", "UISlash", "TaskSlash", "FlakeSlash", "PixelSlash", "ToggleSlash"];
/** A group's summary, which reads its name alone. */
const SUMMARY = new RegExp(`^(${GROUPS.map((name) => name.replace(".", "\\.")).join("|")})$`);
const PIXELSLASH_PAGES = ["Overview", "How it works", "Compare", "Pricing", "Docs"];

/** Every element `locator` matches is visible. */
async function allVisible(locator: Locator): Promise<void> {
  await Promise.all((await locator.all()).map(async (each) => expect(each).toBeVisible()));
}

test("the Menu on /pixelslash/pricing holds every group and works without script", async ({ page }) => {
  await page.goto("/pixelslash/pricing");
  const menu = page.getByRole("banner").getByRole("button", { name: /menu/i });
  await menu.focus();
  await page.keyboard.press("Enter");
  const groups = page.getByRole("group", { name: "Site" });
  await expect(groups.getByText(SUMMARY)).toHaveText(GROUPS);
  await allVisible(groups.getByText(SUMMARY));
  const pages = groups.getByRole("navigation", { name: "PixelSlash" }).getByRole("link");
  await expect(pages).toHaveText(PIXELSLASH_PAGES);
  await allVisible(pages);
  await expect(pages.filter({ hasText: "Pricing" })).toHaveAttribute("aria-current", "page");

  const taskslash = groups.getByRole("navigation", { name: "TaskSlash" }).getByRole("link");
  await expect(taskslash).toBeHidden();
  await groups.getByText("TaskSlash", { exact: true }).click();
  await expect(taskslash).toBeVisible();

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, "the page scrolls sideways").toBe(0);
});
