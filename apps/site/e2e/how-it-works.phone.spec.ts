import { expect, test } from "@playwright/test";
import { open } from "./ready.ts";

/*
 * /how-it-works on a phone: the drawing is too small for its own words, so the stage hides them and the
 * list under it, "Words in the drawing", shows them instead. The list must hold every word its scene draws.
 */

test("the phone label list shows every word of its scene's drawing, in every scene", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/how-it-works");
  // The storybook's root has no role of its own; its list and drawing are both inside it.
  const book = page.getByTestId("how-it-works-storybook");
  await expect(book).toHaveAttribute("data-ready", "true");
  const chapters = book.getByRole("group", { name: "Storybook scenes" }).getByRole("button");
  await expect(chapters).toHaveCount(9);
  const list = book.getByRole("list", { name: "Words in the drawing" });

  // The scenes are visited one after another: each click replaces the scene the last one read.
  /* oxlint-disable no-await-in-loop */
  for (let index = 0; index < 9; index += 1) {
    await chapters.nth(index).click();
    await expect(book.getByText(`Scene ${index + 1} of 9`, { exact: true })).toBeVisible();
    const scene = (await book.getAttribute("data-scene")) ?? String(index + 1);
    await expect(list, scene).toBeVisible();
    // The drawing's words are hidden on a phone but still in the page; they are what the list must hold.
    const drawn = await book.evaluate((root) =>
      // oxlint-disable-next-line ui-testing/no-node-access -- the hidden SVG words have no role; they are the list's expected contents
      [...root.querySelectorAll("svg text")].map((node) => node.textContent ?? ""),
    );
    const shown = await list.getByRole("listitem").allTextContents();
    const words = [...new Set(drawn.map((word) => word.trim()).filter((word) => word !== ""))].toSorted();
    expect(words.length, scene).toBeGreaterThan(0);
    expect(shown.map((word) => word.trim()).toSorted(), scene).toEqual(words);
  }
  /* oxlint-enable no-await-in-loop */
});
