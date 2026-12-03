import { expect, test } from "@playwright/test";
import { flagLines } from "./flag-lines.ts";
import { open } from "./ready.ts";

/*
 * The PixelSlash home page never breaks the `--upload` flag across two lines on a 1280 wide desktop, in both themes:
 * every place the main area writes it fills one line box. How the call to action looks stays the visual
 * check's.
 */

test.use({ viewport: { width: 1280, height: 800 } });

for (const theme of ["light", "dark"] as const) {
  test(`the --upload flag stays on one line in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await open(page, "/pixelslash");
    const lines = await flagLines(page, "--upload");
    expect(lines.length).toBeGreaterThan(0);
    for (const count of lines) expect(count).toBe(1);
  });
}
