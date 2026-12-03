import { expect, test } from "@playwright/test";
import { open } from "./ready.ts";

/*
 * The suite header on /pixelslash at 1440 wide, in both themes, is one row: no taller than 64px, with
 * the tools switcher and PixelSlash's own pages both in it, no Menu button, and its end in full view
 * (a row that overflows keeps its height and scrolls sideways, clipping its end). How the header looks
 * stays the visual check's (pixelslash.config.ts).
 */

/** One header row (56px) and its rule, with room to spare; two rows are over 100px. */
const ONE_ROW = 64;

test.use({ viewport: { width: 1440, height: 900 } });

for (const theme of ["light", "dark"] as const) {
  test(`the header on /pixelslash is one row with the tools and the pages in it, in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await open(page, "/pixelslash");
    const header = page.getByRole("banner");
    await expect(header.getByRole("navigation", { name: "Tools" })).toBeVisible();
    await expect(header.getByRole("navigation", { name: "PixelSlash" })).toBeVisible();
    await expect(header.getByRole("button", { name: /menu/i })).toBeHidden();
    // The row's two ends in full view: a row that overflows scrolls sideways and clips its end.
    const pages = header.getByRole("navigation", { name: "PixelSlash" }).getByRole("link");
    await expect(pages.first()).toBeInViewport({ ratio: 1 });
    await expect(pages.last()).toBeInViewport({ ratio: 1 });
    await expect(header.getByRole("button", { name: /^Switch to/ })).toBeInViewport({ ratio: 1 });
    // oxlint-disable-next-line no-restricted-properties -- the header's height (one row, 64px or less) is the behaviour this ticket asks of it; how it looks stays the visual check's
    const box = await header.boundingBox();
    expect(box?.height ?? Number.POSITIVE_INFINITY).toBeLessThanOrEqual(ONE_ROW);
  });
}
