import { expect, test } from "@playwright/test";
import { open } from "./ready.ts";

/*
 * The PixelSlash home hero on a 390 wide phone: its three actions sit on one row, so none wraps onto a
 * line of its own. Where they sit is the behaviour, so this reads their boxes; how they look stays the
 * visual check's. The theme moves no box, so one theme is enough for the actions. The demo's Branch and
 * Main chips sit in a bar below the shot, so neither covers the Starter card or any text in it; that
 * runs in both themes.
 */

test.use({ viewport: { width: 390, height: 844 } });

test("the hero's actions sit on one row at 390 wide", async ({ page }) => {
  await open(page, "/pixelslash");
  // The hero's action row has no role of its own; its test id names it.
  const links = await page.getByTestId("hero-actions").getByRole("link").all();
  expect(links).toHaveLength(3);
  // oxlint-disable-next-line no-restricted-properties -- that the hero's actions share one row is what this spec checks; how they look stays the visual check's
  const boxes = await Promise.all(links.map(async (link) => link.boundingBox()));
  const middles = boxes.map((box) => (box === null ? Number.NaN : box.y + box.height / 2));
  // A link with no box is shorter than the filled button beside it, so the row is read at its middle.
  for (const middle of middles) expect(Math.abs(middle - (middles[0] ?? 0))).toBeLessThanOrEqual(2);
});

type Box = { x: number; y: number; width: number; height: number } | null;

/** Tolerance in CSS pixels, for boxes that meet at a fraction of one. */
const SLACK = 0.5;

/** True when `inner` lies within `outer` on every side; a missing box is inside nothing. */
const inside = (inner: Box, outer: Box): boolean =>
  inner !== null &&
  outer !== null &&
  inner.x >= outer.x - SLACK &&
  inner.y >= outer.y - SLACK &&
  inner.x + inner.width <= outer.x + outer.width + SLACK &&
  inner.y + inner.height <= outer.y + outer.height + SLACK;

for (const scheme of ["light", "dark"] as const) {
  test(`the demo's chips sit in their bar below the shot at 390 wide, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, "/pixelslash");
    // The shot and the chip bar are decoration with no role or name of their own; their test ids name them.
    const demo = page.getByTestId("slash-demo");
    const strip = demo.getByTestId("slash-demo-chips");
    const chips = ["Branch", "Main"].map((name) => strip.getByText(name, { exact: true }));
    await Promise.all(chips.map(async (chip) => expect(chip).toBeVisible()));
    // oxlint-disable-next-line no-restricted-properties -- that the chips sit in their bar below the shot is what this spec checks; how they look stays the visual check's
    const [shot, bar, ...boxes] = await Promise.all([demo.getByTestId("slash-demo-shot"), strip, ...chips].map(async (el) => el.boundingBox()));
    const sizes = await Promise.all(
      // oxlint-disable-next-line no-restricted-globals -- chip text at 14px or more is what this spec checks; the rest of the look stays the visual check's
      chips.map(async (chip) => chip.evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize))),
    );
    // A missing box reads as NaN, which fails the comparison.
    expect(bar?.y ?? Number.NaN).toBeGreaterThanOrEqual((shot?.y ?? Number.NaN) + (shot?.height ?? Number.NaN) - SLACK);
    expect(boxes.map((box) => inside(box, bar ?? null))).toEqual([true, true]);
    for (const size of sizes) expect(size).toBeGreaterThanOrEqual(14);
  });
}
