import { expect, type Locator, test } from "@playwright/test";
import { open } from "./ready.ts";

/*
 * /how-it-works in a real browser, on a desktop and a phone: the animated storybook steps through its
 * scenes with its buttons, the arrow keys and the product bar. Its autoplay is how-it-works.desktop.spec.ts.
 * The words are in src/how-it-works/approved-copy.built.test.ts; how the scenes look is the visual check's
 * (pixelslash.config.ts). Every scene keeps its visible text at 14px or more on both.
 */

/** The smallest size any visible text in the storybook may render at, in CSS pixels. */
const MIN_TEXT_PX = 14;

/** The storybook's button for one scene, by the scene's title. */
const chapter = (book: Locator, label: string): Locator =>
  book.getByRole("group", { name: "Storybook scenes" }).getByRole("button", { name: new RegExp(`${label}$`) });

test("the animated storybook steps through scenes with buttons and arrow keys", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/how-it-works");
  // The storybook's scene and playback state are attributes on its root, which has no role of its own.
  const book = page.getByTestId("how-it-works-storybook");
  const nextBtn = book.getByRole("button", { name: "Next scene" });

  await test.step("opens still, on the first scene", async () => {
    await book.scrollIntoViewIfNeeded();
    await expect(book).toBeVisible();
    await expect(book).toHaveAttribute("data-ready", "true");
    await expect(book).toHaveAttribute("data-scene", "explore");
    await expect(book).toHaveAttribute("data-playing", "false");
    await expect(book).toHaveAttribute("data-animated", "false");
    await expect(book.getByText("Scene 1 of 9", { exact: true })).toBeVisible();
  });

  await test.step("the Next and Previous buttons move one scene and announce it", async () => {
    await nextBtn.click();
    await expect(book).toHaveAttribute("data-scene", "shape");
    await expect(book.getByText("Scene 2 of 9", { exact: true })).toBeVisible();
    await expect(book.getByText("Scene 2 of 9: Shape the ticket", { exact: true })).toBeAttached();
    await book.getByRole("button", { name: "Previous scene" }).click();
    await expect(book).toHaveAttribute("data-scene", "explore");
  });

  await test.step("the arrow keys move one scene", async () => {
    await nextBtn.focus();
    await page.keyboard.press("ArrowRight");
    await expect(book).toHaveAttribute("data-scene", "shape");
    await page.keyboard.press("ArrowLeft");
    await expect(book).toHaveAttribute("data-scene", "explore");
  });

  await test.step("a scene's button jumps to it", async () => {
    await chapter(book, "Inbox, gate and ship").click();
    await expect(book).toHaveAttribute("data-scene", "ship");
    await expect(book.getByText("Scene 7 of 9", { exact: true })).toBeVisible();
    await chapter(book, "Good night retro").click();
    await expect(book).toHaveAttribute("data-scene", "retro");
    await expect(book.getByText("Scene 9 of 9", { exact: true })).toBeVisible();
  });

  await test.step("a product in the bar marks its scenes and jumps to the first", async () => {
    const bar = book.getByRole("group", { name: "Show the scenes a product appears in" });
    const toggle = bar.getByRole("button", { name: "ToggleSlash" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(book).toHaveAttribute("data-scene", "rollout");
    await expect(chapter(book, "Live rollout")).toHaveAttribute("data-highlight", "true");
    await expect(chapter(book, "Inbox, gate and ship")).not.toHaveAttribute("data-highlight", "true");
    await bar.getByRole("button", { name: "TaskSlash" }).click();
    await expect(book).toHaveAttribute("data-scene", "build");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await bar.getByRole("button", { name: "TaskSlash" }).click();
    await expect(chapter(book, "Parallel builds")).not.toHaveAttribute("data-highlight", "true");
  });

  await test.step("Play and Pause start and stop the animation", async () => {
    await book.getByRole("button", { name: "Play animation" }).click();
    await expect(book).toHaveAttribute("data-playing", "true");
    await expect(book).toHaveAttribute("data-animated", "true");
    await expect(book).toHaveAttribute("data-paused", "false");
    await book.getByRole("button", { name: "Pause animation" }).click();
    await expect(book).toHaveAttribute("data-playing", "false");
    await expect(book).toHaveAttribute("data-paused", "true");
  });
});

test("no visible text in the storybook renders under 14px, in any scene", async ({ page }) => {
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
});
