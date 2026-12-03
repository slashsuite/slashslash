import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { GROUPS, LISTED_PAGES, START_WITH } from "#/pixelslash/doc/docs-map";

/*
 * The built /pixelslash/docs landing (`bunx moon run site:test` builds first): Get started leads it with
 * the first CI and review pages, and every link's words are the title of the page it opens.
 */

const DIST = resolve(import.meta.dirname, "../../../dist");

const built = (file: string): string => {
  const path = resolve(DIST, file);
  if (!existsSync(path)) throw new Error(`No built page at ${path}. Run the build first: bunx moon run site:build.`);
  return readFileSync(path, "utf8");
};

const decode = (html: string): string =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

describe("the built docs index", () => {
  test("every link on the docs index reads as the title of the page it opens", () => {
    const index = built("pixelslash/docs.html");
    const links = [...index.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].flatMap(([, attrs = "", text = ""]) => {
      const slug = attrs.match(/href="\/pixelslash\/docs\/([a-z0-9-]+)"/)?.[1];
      return attrs.includes('data-testid="docs-index-link"') && slug !== undefined ? [{ slug, text }] : [];
    });
    expect(links).toHaveLength(LISTED_PAGES.length);
    for (const { slug, text } of links) {
      const page = built(`pixelslash/docs/${slug}.html`);
      const h1 = decode(page.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "");
      expect(decode(text), slug).toBe(h1);
    }
  });

  test("Get started leads the docs index and holds the first CI and review pages", () => {
    const index = built("pixelslash/docs.html");
    const cards = index.split('data-testid="docs-group-card"').slice(1);
    expect(cards).toHaveLength(GROUPS.length);
    expect(GROUPS[0]?.title).toBe("Get started");
    const first = cards[0] ?? "";
    for (const group of START_WITH) {
      const lead = LISTED_PAGES.find((page) => page.group === group);
      expect(first, group).toContain(`href="/pixelslash/docs/${lead?.slug ?? ""}"`);
    }
    for (const page of LISTED_PAGES.filter((item) => item.group === "start"))
      expect(first).toContain(`href="/pixelslash/docs/${page.slug}"`);
  });

});
