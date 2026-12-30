import { setInterval } from "node:timers";
import { AxeBuilder } from "@axe-core/playwright";
import { type BrowserContext, type ConsoleMessage, expect, type Page, test, type TestInfo } from "@playwright/test";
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

type ScrollEvent = "schedule" | "frame" | "timer" | "advance" | "resolved" | "heartbeat";

function isScrollEvent(kind: string | undefined): kind is ScrollEvent {
  return kind === "schedule" || kind === "frame" || kind === "timer" || kind === "advance" || kind === "resolved" || kind === "heartbeat";
}

// Renderer messages share Chromium's transport. Silence cannot distinguish a stuck renderer
// from transport loss. Only the worker clock runs independently of that connection.
function observeScroll(page: Page) {
  const start = performance.now();
  const elapsed = () => Math.round(performance.now() - start);
  const counts = { schedule: 0, frame: 0, timer: 0, advance: 0, resolved: 0, heartbeat: 0 };
  const events: { kind: ScrollEvent; step: number; rendererMs: number; workerMs: number; geometry: number[] }[] = [];
  const evidence = {
    counts,
    events,
    workerBeats: 0,
    lastWorkerMs: null as number | null,
    lastRendererMs: null as number | null,
    receivedMs: null as number | null,
  };
  const clock = setInterval(() => {
    evidence.workerBeats++;
    evidence.lastWorkerMs = elapsed();
  }, 500);

  function record(message: ConsoleMessage): void {
    if (message.type() !== "debug") return;
    const text = message.text();
    if (text.length > 96) return;
    const match = /^scroll:([a-z]+) (\d{1,3}) (\d{1,8})(?: (\d{1,9}) (\d{1,9}) (\d{1,9}))?$/u.exec(text);
    if (!match) return;
    const [, kind, index, time, y, viewport, height] = match;
    if (!isScrollEvent(kind)) return;
    const step = Number(index);
    if (step > 100 || (kind === "schedule") !== (y !== undefined)) return;
    const rendererMs = Number(time);
    counts[kind]++;
    if (kind === "heartbeat") evidence.lastRendererMs = rendererMs;
    const geometry = y === undefined ? [] : [Number(y), Number(viewport), Number(height)];
    if (events.length === 128) events.shift();
    events.push({ kind, step, rendererMs, workerMs: elapsed(), geometry });
  }
  page.on("console", record);
  return {
    evidence,
    elapsed,
    stop() {
      clearInterval(clock);
      page.off("console", record);
    },
  };
}

const pending = new WeakMap<TestInfo, ReturnType<typeof observeScroll>>();

test.afterEach(async () => {
  const info = test.info();
  // A test timeout can run this hook while evaluate is still pending, before its finally.
  const scroll = pending.get(info);
  if (!scroll) return;
  pending.delete(info);
  scroll.stop();
  if (info.status !== "timedOut") return;
  try {
    const body = Buffer.from(JSON.stringify({ ...scroll.evidence, elapsedMs: scroll.elapsed() }));
    if (body.length <= 32 * 1024) await info.attach("scroll-progress", { body, contentType: "application/json" });
  } catch {
    // Preserve the original timeout even if the reporter cannot save the attachment.
  }
});

/** Recheck the page height after each step in case lazy content extends the page. */
async function evaluateScroll(page: Page) {
  return page.evaluate(async () => {
    const root = document.documentElement;
    const start = performance.now();
    let steps = 0;
    function emit(kind: ScrollEvent, geometry = ""): void {
      try {
        window.console.debug(`scroll:${kind} ${steps} ${Math.round(performance.now() - start)}${geometry}`);
      } catch {
        // Diagnostics must never prevent a step.
      }
    }
    let beats = 0;
    const heartbeat = window.setInterval(() => {
      emit("heartbeat");
      if (++beats === 60) clearInterval(heartbeat);
    }, 500);
    try {
      await new Promise<void>((resolve) => {
        function advance(): void {
          emit("advance");
          if (steps >= 100 || window.scrollY + window.innerHeight >= root.scrollHeight - 1) {
            resolve();
            emit("resolved");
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
            emit("frame");
            advance();
          });
          const timer = window.setTimeout(() => {
            cancelAnimationFrame(frame);
            emit("timer");
            advance();
          }, 100);
          emit("schedule", ` ${Math.round(window.scrollY)} ${window.innerHeight} ${root.scrollHeight}`);
        }
        scheduleStep();
      });
      return { scrollY: window.scrollY, innerHeight: window.innerHeight, scrollHeight: root.scrollHeight };
    } finally {
      clearInterval(heartbeat);
    }
  });
}

async function scrollDown(page: Page): Promise<void> {
  const info = test.info();
  const scroll = observeScroll(page);
  pending.set(info, scroll);
  try {
    const { scrollY, innerHeight, scrollHeight } = await evaluateScroll(page);
    scroll.evidence.receivedMs = scroll.elapsed();
    if (info.status !== "timedOut") pending.delete(info);
    expect(scrollY + innerHeight, `scrollY=${scrollY}, innerHeight=${innerHeight}, scrollHeight=${scrollHeight}`).toBeGreaterThanOrEqual(scrollHeight - 1);
  } finally {
    scroll.stop();
  }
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
