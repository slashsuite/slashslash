import { expect, test } from "@playwright/test";
import { allVisible, expectRail, GROUPS, PIXELSLASH_PAGES, SUMMARY } from "./sidenav.ts";

/*
 * The site nav on /pixelslash with script off. The live page never hydrates its shell, so this is what
 * a reader sees there. From lg the rail holds every group and another opens from its summary by
 * keyboard; below lg the groups are in the Menu, which opens as a native popover. With script off,
 * html[data-hydrated] is never set, so this spec skips ready.ts and goes to the page directly.
 */

test.use({ javaScriptEnabled: false });

for (const width of [1024, 1280, 1440] as const) {
  test(`the rail on /pixelslash works without script at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pixelslash");
    await expectRail(page);
    const rail = page.getByRole("complementary", { name: "Site" });
    const uislash = rail.getByRole("navigation", { name: "UISlash" }).getByRole("link");
    await expect(uislash.first()).toBeHidden();
    // A summary has no role to focus it by, so the keyboard walks there as a reader does: from the
    // toggle, the last control in the top bar, past the suite's and OmniSlash's summaries.
    await page
      .getByRole("banner")
      .getByRole("button", { name: /^Switch to/ })
      .focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(uislash).toHaveCount(2);
    await allVisible(uislash);
  });
}

test("below lg the Menu holds every group and opens without script at 768", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/pixelslash");
  await expect(page.getByRole("complementary", { name: "Site" })).toBeHidden();
  const menu = page.getByRole("banner").getByRole("button", { name: /menu/i });
  await expect(menu).toBeVisible();
  await menu.focus();
  await page.keyboard.press("Enter");
  const groups = page.getByRole("group", { name: "Site" });
  await expect(groups.getByText(SUMMARY)).toHaveText(GROUPS);
  await allVisible(groups.getByText(SUMMARY));
  const pages = groups.getByRole("navigation", { name: "PixelSlash" }).getByRole("link");
  await expect(pages).toHaveText(PIXELSLASH_PAGES);
  await allVisible(pages);
});
