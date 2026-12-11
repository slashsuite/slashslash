import { expect, test } from "@playwright/test";
import { open } from "./ready.ts";

/*
 * The PixelSlash pricing page shows its one plan at a glance at 1440x900, in both themes: one card with a
 * heading, the line that no feature sits behind a paid plan and exactly one action, ending inside the first screen. How the card
 * looks stays the visual check's.
 */

const VIEWPORT = { width: 1440, height: 900 } as const;

test.use({ viewport: VIEWPORT });

for (const theme of ["light", "dark"] as const) {
  test(`the one plan, its price and its action sit above the fold in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await open(page, "/pixelslash/pricing");
    // The plan card has no role that tells it from the licence brief; its test id names it.
    const plan = page.getByTestId("pricing-plan");
    await expect(plan).toHaveCount(1);
    await expect(plan.getByRole("heading")).toHaveCount(1);
    await expect(plan.getByText("No feature sits behind a paid plan.")).toBeVisible();
    await expect(plan.getByRole("link").or(plan.getByRole("button"))).toHaveCount(1);
    // oxlint-disable-next-line no-restricted-properties -- the plan ending inside the first screen is what this spec checks; how it looks stays the visual check's
    const box = await plan.boundingBox();
    expect(box).not.toBeNull();
    expect((box?.y ?? Number.POSITIVE_INFINITY) + (box?.height ?? 0)).toBeLessThanOrEqual(VIEWPORT.height);
  });
}
