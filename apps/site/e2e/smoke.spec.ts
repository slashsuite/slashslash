import { expect, test, type APIRequestContext } from "@playwright/test";
import { NotFound } from "@slashsuite/ui-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BUILD_COMMIT_PATTERN } from "../src/content/build-commit.ts";

/*
 * After a deploy, against the live host (SMOKE_BASE_URL): robots.txt names the sitemap, the sitemap lists
 * pages, and each page it lists answers 200 itself (no redirect) with its canonical the same URL; the
 * home page names the commit it was built from, and the deployed one when SMOKE_EXPECT_COMMIT is set; and
 * an unknown path answers a real 404 with the site's 404 page, not a 200 fallback. The host has no
 * redirect table, so there is no 301 check.
 *
 * The spec imports nothing from the page list (src/content/pages.ts): that pulls in the uislash source,
 * which the deploy's smoke job does not check out. The live sitemap is the page list here; the built-output
 * test (site.built.test.ts) already holds the sitemap to exactly the page list.
 */

const h1 = (html: string): string | undefined => /<h1[^>]*>(.*?)<\/h1>/s.exec(html)?.[1];
const heading = h1(renderToStaticMarkup(createElement(NotFound)));

const buildCommitOf = (html: string): string | undefined => /<meta name="build-commit" content="([^"]*)"/.exec(html)?.[1];
const canonicalOf = (html: string): string | undefined => /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1];

/** The sitemap's `<loc>`s, read once per worker. */
let locs: Promise<string[]> | undefined;
function sitemapLocs(request: APIRequestContext): Promise<string[]> {
  locs ??= request
    .get("/sitemap.xml", { maxRedirects: 0 })
    .then((response) => response.text())
    .then((xml) => [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1] ?? ""));
  return locs;
}

test("an unknown path answers 404 with the site's 404 page", async ({ request }) => {
  expect(heading).toBeTruthy();
  const response = await request.get(`/no-such-page-${crypto.randomUUID()}`, { maxRedirects: 0 });
  expect(response.status()).toBe(404);
  // The h1 itself: the 404 page's <title> carries the same words.
  expect(h1(await response.text())).toBe(heading);
});

test("robots.txt answers as plain text and names the sitemap", async ({ request }) => {
  const response = await request.get("/robots.txt", { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/^text\/plain\b/);
  expect(await response.text()).toMatch(/^Sitemap: https:\/\/\S+\/sitemap\.xml$/m);
});

test("the sitemap answers as XML and lists pages", async ({ request }) => {
  const response = await request.get("/sitemap.xml", { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/^(application|text)\/xml\b/);
  expect(await sitemapLocs(request)).not.toHaveLength(0);
});

const EXPECT_COMMIT = process.env["SMOKE_EXPECT_COMMIT"];
/** How long an edge may keep serving the previous page after the upload before the check fails. */
const COMMIT_WAIT_MS = 120_000;
const expectsCommit = EXPECT_COMMIT !== undefined && EXPECT_COMMIT !== "";

/**
 * One fresh read of the home page's build commit: a new query each time, so no cache answers with an
 * older copy.
 */
async function readCommit(request: APIRequestContext): Promise<{ status: number; seen: string | undefined }> {
  // oxlint-disable-next-line ui-testing/no-raised-timeout -- a live edge over the internet, not the local build
  const response = await request.get(`/?commit-check=${crypto.randomUUID()}`, { timeout: 15_000 });
  return { status: response.status(), seen: response.ok() ? buildCommitOf(await response.text()) : undefined };
}

/** Waits, up to COMMIT_WAIT_MS, until the live home page names SMOKE_EXPECT_COMMIT. */
async function waitForDeployedCommit(request: APIRequestContext): Promise<void> {
  await expect
    // A dropped connection while the edge switches over counts as not yet, like an older sha.
    .poll(async () => (await readCommit(request).catch(() => undefined))?.seen, {
      message: `the live home page never named the deployed ${EXPECT_COMMIT}`,
      intervals: [5_000],
      // oxlint-disable-next-line ui-testing/no-raised-timeout -- the live edge takes up to COMMIT_WAIT_MS to serve a new deploy
      timeout: COMMIT_WAIT_MS,
    })
    .toBe(EXPECT_COMMIT);
}

/**
 * After a deploy, waits until the edge serves it, so the pages are not asked while it switches over from
 * the previous deploy; with no SMOKE_EXPECT_COMMIT it returns at once.
 */
async function afterTheDeploySwitch(request: APIRequestContext): Promise<void> {
  if (!expectsCommit) return;
  // oxlint-disable-next-line ui-testing/no-raised-timeout -- the wait takes up to COMMIT_WAIT_MS, and the sweep needs room after it
  test.setTimeout(COMMIT_WAIT_MS + 120_000);
  await waitForDeployedCommit(request);
}

/** Pages asked of the host at once: the sitemap lists well over a hundred, too many to ask one by one. */
const PAGE_CONCURRENCY = 8;

test("each page the sitemap lists answers 200 with itself as canonical", async ({ request }) => {
  await afterTheDeploySwitch(request);
  const pages = await sitemapLocs(request);
  expect(pages, "the sitemap lists pages to ask").not.toHaveLength(0);
  const check = async (loc: string): Promise<void> => {
    // The loc is the live URL; its path is asked of the host under test.
    const path = new URL(loc).pathname;
    const response = await request.get(path, { maxRedirects: 0 });
    expect.soft(response.status(), `${path} answers 200 (cf-ray ${response.headers()["cf-ray"] ?? "none"})`).toBe(200);
    expect.soft(canonicalOf(await response.text()), `${path} names itself as canonical`).toBe(loc);
  };
  // PAGE_CONCURRENCY lanes side by side, each asking its share of the pages one after another.
  const lanes = Array.from({ length: PAGE_CONCURRENCY }, (_unused, lane) => pages.filter((_loc, at) => at % PAGE_CONCURRENCY === lane));
  await Promise.all(lanes.map((lane) => lane.reduce((done, loc) => done.then(() => check(loc)), Promise.resolve())));
});

test("the home page names the commit it was built from", async ({ request }) => {
  const { status, seen } = await readCommit(request);
  expect(status, `HTTP ${status}, build-commit ${seen ?? "(none)"}`).toBe(200);
  expect(seen).toMatch(BUILD_COMMIT_PATTERN);
});

// Only after a deploy, which says what it deployed.
if (expectsCommit) {
  test("the home page names the deployed commit", async ({ request }) => {
    // oxlint-disable-next-line ui-testing/no-raised-timeout -- the live edge takes up to COMMIT_WAIT_MS to serve a new deploy
    test.setTimeout(COMMIT_WAIT_MS + 30_000);
    await waitForDeployedCommit(request);
  });
}
