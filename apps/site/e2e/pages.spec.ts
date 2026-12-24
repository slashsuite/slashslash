import { AxeBuilder } from "@axe-core/playwright";
import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { PAGES } from "../src/content/pages.ts";
import { open } from "./ready.ts";

/*
 * Every page, plus one unknown path, in each theme, on a desktop and a phone: it answers its status
 * and loads, never scrolls sideways, passes axe, and makes no request off the site. What a page
 * contains (its title, meta, canonical, headings and links) is checked on the built files in Vitest
 * (the src/**\/*.built.test.* files). How each page looks, in each theme and viewport, is the visual
 * check's (pixelslash.config.ts).
 */

const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];

const ROUTES = [...PAGES.map((page) => ({ path: page.path, status: 200 })), { path: "/no-such-page", status: 404 }];

/** Recheck the page height after each step in case lazy content extends the page. */
async function scrollDown(page: Page): Promise<void> {
  const { scrollY, innerHeight, scrollHeight } = await page.evaluate(async () => {
    const root = document.documentElement;
    await new Promise<void>((resolve) => {
      let steps = 0;
      function advance(): void {
        if (steps >= 100 || window.scrollY + window.innerHeight >= root.scrollHeight - 1) {
          resolve();
          return;
        }
        window.scrollTo(0, window.scrollY + window.innerHeight);
        steps++;
        scheduleStep();
      }
      // Start on a frame too, so the first two scrolls do not share a rendering opportunity.
      function scheduleStep(): void {
        const frame = requestAnimationFrame(() => {
          clearTimeout(timer);
          advance();
        });
        const timer = window.setTimeout(() => {
          cancelAnimationFrame(frame);
          advance();
        }, 100);
      }
      scheduleStep();
    });
    return { scrollY: window.scrollY, innerHeight: window.innerHeight, scrollHeight: root.scrollHeight };
  });
  expect(scrollY + innerHeight, `scrollY=${scrollY}, innerHeight=${innerHeight}, scrollHeight=${scrollHeight}`).toBeGreaterThanOrEqual(scrollHeight - 1);
}

/** Down one viewport at a time, so every lazy loader fires, then waits for the images to settle. */
async function scrollToBottom(page: Page): Promise<void> {
  await scrollDown(page);
  await expect.poll(() => page.evaluate(() => [...document.images].filter((i) => i.getClientRects().length > 0).every((i) => i.complete))).toBe(true);
}

type Route = { path: string; status: number };
type Fixtures = { page: Page; context: BrowserContext; baseURL: string | undefined };

/** The page at `path` in `theme`: its status, axe, the load to the bottom with no request off the site, no sideways scroll. */
async function checkPage(fixtures: Fixtures, route: Route, theme: Theme): Promise<void> {
  const { page, context, baseURL } = fixtures;
  const { path, status } = route;
  // UISlash Table's overflow-x-auto wrapper does not yet set tabindex="0"; drop this exclusion once
  // @slashsuite/ui-react makes Table's scroll container keyboard-focusable.
  const axeExcluded = path === "/uislash" || path.startsWith("/uislash/") ? ["scrollable-region-focusable"] : [];
  const origin = new URL(baseURL ?? "").origin;
  const leaked: string[] = [];
  await context.route("**/*", async (request) => {
    const url = new URL(request.request().url());
    if (url.origin === origin || url.hostname === "127.0.0.1") return request.fallback();
    leaked.push(url.href);
    return request.abort();
  });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });

  await test.step("answers its status and hydrates", async () => {
    const response = await open(page, path);
    expect(response?.status()).toBe(status);
  });

  await test.step("passes axe", async () => {
    const axe = await new AxeBuilder({ page }).disableRules(axeExcluded).analyze();
    const violations = axe.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")} (${n.any.map((c) => c.message).join("; ")})`));
    expect(violations).toEqual([]);
  });

  await test.step("loads to the bottom without leaving the site", async () => {
    await scrollToBottom(page);
    expect(leaked).toEqual([]);
  });

  // After the scroll, so lazy content that loaded on the way down counts too.
  await test.step("never scrolls sideways", async () => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "the page scrolls sideways").toBe(0);
  });
}

for (const route of ROUTES) {
  for (const theme of THEMES) {
    test(`${route.path} in ${theme}`, async ({ page, context, baseURL }) => {
      await checkPage({ page, context, baseURL }, route, theme);
    });
  }
}
