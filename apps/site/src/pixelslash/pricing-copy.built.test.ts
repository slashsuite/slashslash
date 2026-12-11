import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

/*
 * The approved copy for /pixelslash/pricing, typed here word for word and read against the built page. It
 * does not import the content module, so a word changed there fails here. Text in backticks is inline code.
 */

const PAGE = resolve(import.meta.dirname, "../../dist/pixelslash/pricing.html");

function html(): string {
  if (!existsSync(PAGE)) throw new Error(`No built page at ${PAGE}. Run the build first: bunx moon run site:build.`);
  return readFileSync(PAGE, "utf8");
}

/** Visible text of a fragment: tags dropped, escapes undone, spaces folded. */
function text(fragment: string): string {
  return fragment
    .replace(/<(script|style|template)[\s\S]*?<\/\1>/g, " ")
    .replace(/<\/?(a|code)\b[^>]*>/g, "")
    .replace(/<\/(span|strong|em)>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&#39;", "'")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ")
    .trim();
}

const COPY = [
  "PixelSlash costs nothing today.",
  "The CLI, self-hosting and the hosted review app at pixelslash.dev are free, and no feature sits behind a paid plan. Paid hosting of the review app is planned, with no date.",
  "You can run all of it yourself: the review app in Docker or on your own Cloudflare account, and the CLI from a clone with `bun install`, then `bun run pixelslash`.",
  "Self-hosted",
  "Runs in Docker with `docker compose up`, one image and one volume, or on your own Cloudflare account (Workers, D1, R2).",
  "No feature sits behind a paid plan.",
  "Self-host the review app",
  "Licence: Elastic License 2.0",
  "You may read the source, run it, self-host it and change it.",
  "You may not offer it to others as a hosted service.",
  "Running costs are in the docs: What it costs to run",
];

const DESCRIPTION =
  "PixelSlash costs nothing today, with no feature behind a paid plan, and is under the Elastic License 2.0: you may run, change and self-host it, but not offer it to others as a hosted service.";

describe("the approved pricing copy, word for word on the built page", () => {
  const page = html();
  const body = text(page.slice(page.indexOf("<body")));

  test("the page carries every line in order", () => {
    let from = 0;
    for (const line of COPY) {
      const at = body.indexOf(line.replaceAll("`", ""), from);
      expect(at, line).toBeGreaterThan(-1);
      from = at + 1;
    }
  });

  test("the h1 is the statement", () => {
    expect(text(page.match(/<h1[\s\S]*?<\/h1>/)?.[0] ?? "")).toBe("PixelSlash costs nothing today.");
  });

  test("the commands are code spans", () => {
    for (const command of ["bun install", "bun run pixelslash", "docker compose up"]) expect(page).toContain(`<code>${command}</code>`);
  });

  test("the running costs line links the cost page", () => {
    expect(page).toMatch(/<a[^>]*href="\/pixelslash\/docs\/what-it-costs"[^>]*>What it costs to run<\/a>/);
  });

  test("every licence link on the page reads as approved (none while the repository is private)", () => {
    const links = [...page.matchAll(/<a[^>]*href="[^"]*\/blob\/main\/LICENSE"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => text(m[1] ?? ""));
    expect(links.filter((link) => link !== "Read the Elastic License 2.0")).toEqual([]);
  });

  test("the meta description is the approved one", () => {
    expect(page).toContain(`<meta name="description" content="${DESCRIPTION}"`);
  });
});
