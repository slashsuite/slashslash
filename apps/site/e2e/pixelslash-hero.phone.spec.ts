import { expect, test } from "@playwright/test";
import { open } from "./ready.ts";

/*
 * The PixelSlash home hero on a 390 wide phone: its three actions sit on one row, so none wraps onto a
 * line of its own. Where they sit is the behaviour, so this reads their boxes; how they look stays the
 * visual check's. The theme moves no box, so one theme is enough for the actions. The demo's Branch and
 * Main chips sit in a bar below the shot, so neither covers the Starter card or any text in it; that
 * runs in both themes, as the ticket asks.
 */

test.use({ viewport: { width: 390, height: 844 } });

test("the hero's actions sit on one row at 390 wide", async ({ page }) => {
  await open(page, "/pixelslash");
  // The hero's action row has no role of its own; its test id names it.
  const links = await page.getByTestId("hero-actions").getByRole("link").all();
  expect(links).toHaveLength(3);
  // oxlint-disable-next-line no-restricted-properties -- one row is what the ticket asks of the hero's actions; how they look stays the visual check's
  const boxes = await Promise.all(links.map(async (link) => link.boundingBox()));
  const middles = boxes.map((box) => (box === null ? Number.NaN : box.y + box.height / 2));
  // A link with no box is shorter than the filled button beside it, so the row is read at its middle.
  for (const middle of middles) expect(Math.abs(middle - (middles[0] ?? 0))).toBeLessThanOrEqual(2);
});

type Box = { x: number; y: number; width: number; height: number } | null;

/** True when two boxes share no pixel; a missing box is never clear of anything. */
const disjoint = (a: Box, b: Box): boolean =>
  a !== null && b !== null && (a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y);

for (const scheme of ["light", "dark"] as const) {
  test(`the demo's chips cover none of the shot at 390 wide, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, "/pixelslash");
    // The shot and the chip bar are decoration with no role or name of their own; their test ids name them.
    const demo = page.getByTestId("slash-demo");
    const chips = ["Branch", "Main"].map((name) => demo.getByTestId("slash-demo-chips").getByText(name, { exact: true }));
    await Promise.all(chips.map(async (chip) => expect(chip).toBeVisible()));
    // oxlint-disable-next-line no-restricted-properties -- that no chip covers the shot is what the ticket asks; how they look stays the visual check's
    const [shot, ...boxes] = await Promise.all([demo.getByTestId("slash-demo-shot"), ...chips].map(async (el) => el.boundingBox()));
    const sizes = await Promise.all(
      // oxlint-disable-next-line no-restricted-globals -- chip text at 14px or more is what the ticket asks; the rest of the look stays the visual check's
      chips.map(async (chip) => chip.evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize))),
    );
    expect(boxes.map((box) => disjoint(box, shot ?? null))).toEqual([true, true]);
    for (const size of sizes) expect(size).toBeGreaterThanOrEqual(14);
  });
}
