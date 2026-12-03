import { expect, type Locator, test } from "@playwright/test";
import { open } from "./ready.ts";

/*
 * The PixelSlash pages set their section headings a clear step below the page title, on a desktop and a
 * phone, in both themes: no h2 in the main area is above three quarters of the h1's size. One Tailwind step
 * below the title is four fifths of it, so a heading within one step of the title fails. Whether the page
 * reads with a second level stays the visual check's. The closing call to action is not a section: the kit
 * sets its headline on the page-title scale with no size to choose, so it is left out.
 */

const THEMES = ["light", "dark"] as const;
const PATHS = ["/pixelslash", "/pixelslash/pricing"] as const;

/** The closing call to action's headline on /pixelslash. */
const CLOSING = "Your pixels stay on your machine.";

/** The largest share of the h1's size an h2 may have. */
const BELOW = 0.75;

const sizes = (headings: Locator): Promise<number[]> =>
  headings.evaluateAll((nodes) =>
    // oxlint-disable-next-line no-restricted-globals -- the size of a heading against the title is the type scale this ticket asks of these pages; the rest of their look stays the visual check's
    nodes.map((node) => Number.parseFloat(getComputedStyle(node).fontSize)),
  );

for (const theme of THEMES) {
  for (const path of PATHS) {
    test(`every section heading on ${path} sits a step below the title in ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await open(page, path);
      const main = page.getByRole("main");
      const [title] = await sizes(main.getByRole("heading", { level: 1 }));
      const headings = await sizes(main.getByRole("heading", { level: 2 }).filter({ hasNotText: CLOSING }));
      expect(title).toBeGreaterThan(0);
      for (const size of headings) expect(size).toBeLessThanOrEqual(BELOW * (title ?? 0));
    });
  }
}
