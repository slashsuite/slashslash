import { expect, test } from "@playwright/test";

/*
 * The suite header on /pixelslash with script off, at the widths below 1440 where its row subnav lays
 * out as a second row: every tool, every page and the theme toggle are in the viewport, and no Menu
 * button shows. The live page never hydrates its header, so this is what a reader sees there. With
 * script off, html[data-hydrated] is never set, so this spec skips ready.ts and goes to the page
 * directly. The one-row header at 1440 stays suite-header.desktop.spec.ts's.
 */

test.use({ javaScriptEnabled: false });

for (const width of [768, 1024, 1280] as const) {
  test(`the header on /pixelslash shows every tool, page and the toggle without script at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pixelslash");
    const header = page.getByRole("banner");
    await expect(header.getByRole("button", { name: /menu/i })).toBeHidden();
    await expect(header.getByRole("navigation", { name: "Tools" })).toBeVisible();
    await expect(header.getByRole("navigation", { name: "PixelSlash" })).toBeVisible();
    const links = await header.getByRole("link").all();
    await Promise.all(links.map((link) => expect(link).toBeInViewport({ ratio: 1 })));
    await expect(header.getByRole("button", { name: /^Switch to/ })).toBeInViewport({ ratio: 1 });
  });
}
