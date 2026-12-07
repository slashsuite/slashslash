import { expect, type Page } from "@playwright/test";
import { open } from "./ready.ts";

/** The smallest size any visible text in the storybook may render at, in CSS pixels. */
const MIN_TEXT_PX = 14;

/**
 * Opens /how-it-works and visits every storybook scene, failing on any visible text under 14px. Text in
 * the drawing renders at its font size times the drawing's scale on screen, which getScreenCTM gives
 * with every nested transform.
 */
export async function expectNoStorybookTextUnder14(page: Page): Promise<void> {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/how-it-works");
  // The storybook's root has no role of its own; its text, chrome and drawing are all inside it.
  const book = page.getByTestId("how-it-works-storybook");
  await expect(book).toHaveAttribute("data-ready", "true");
  const chapters = book.getByRole("group", { name: "Storybook scenes" }).getByRole("button");
  await expect(chapters).toHaveCount(9);

  // The scenes are visited one after another: each click replaces the scene the last one measured.
  /* oxlint-disable no-await-in-loop */
  for (let index = 0; index < 9; index += 1) {
    await chapters.nth(index).click();
    await expect(book.getByText(`Scene ${index + 1} of 9`, { exact: true })).toBeVisible();
    const scene = (await book.getAttribute("data-scene")) ?? String(index + 1);
    // Every visible text node in the storybook and the size it renders at. Text in the drawing renders at its
    // font size times the drawing's scale on screen, which getScreenCTM gives with every nested transform.
    const sizes = await book.evaluate((root) => {
      const found: { text: string; px: number }[] = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
        const text = (node.textContent ?? "").trim();
        // oxlint-disable-next-line ui-testing/no-node-access -- a text node's size is its element's; every node is measured, none is found
        const element = node.parentElement;
        if (text === "" || element === null || !element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
        // oxlint-disable-next-line no-restricted-globals -- the rendered text size is the behaviour asked for here (14px or more); the rest of the look stays the visual check's
        const declared = Number.parseFloat(getComputedStyle(element).fontSize);
        if (element instanceof SVGGraphicsElement) {
          const ctm = element.getScreenCTM();
          found.push({ text, px: ctm === null ? 0 : declared * Math.hypot(ctm.a, ctm.b) });
        } else {
          found.push({ text, px: declared });
        }
      }
      return found;
    });
    expect(sizes.length, scene).toBeGreaterThan(0);
    expect(
      sizes.filter(({ px }) => px < MIN_TEXT_PX - 0.01).map(({ text, px }) => `${text}: ${px.toFixed(1)}px`),
      `${scene}: text under ${MIN_TEXT_PX}px`,
    ).toEqual([]);
  }
  /* oxlint-enable no-await-in-loop */
}
