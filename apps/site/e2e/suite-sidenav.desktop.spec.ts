import { expect, test } from "@playwright/test";
import { allVisible, expectRail } from "./sidenav.ts";
import { open } from "./ready.ts";

/*
 * The site nav on /pixelslash from lg, script on: the top bar holds the brand and the theme toggle
 * only, and every group sits in the rail named Site, PixelSlash open on its Overview. Another group
 * opens from its summary. How the rail looks stays the visual check's (pixelslash.config.ts).
 */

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
