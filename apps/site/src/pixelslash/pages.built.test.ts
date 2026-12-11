import { existsSync, globSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import data from "@pixelslash-src/docs/capabilities/data.json";
import report from "@pixelslash-src/apps/site/src/content/report.json";
import securitySource from "@pixelslash-src/SECURITY.md?raw";
import selfHostSource from "@pixelslash-src/apps/web/SELF-HOST.md?raw";
import { lexer } from "marked";
import { SITE_NAME } from "#/content/site";
import { STAGES } from "#/content/stages";
import { PAGES, type SitePath } from "#/pixelslash/content/pages";
import { plainText, TICKET_ID } from "#/pixelslash/doc/doc-text";
import { docPage, SECURITY_DOC, SELF_HOST_DOC } from "#/pixelslash/doc/docs";
import type { Doc } from "#/pixelslash/doc/markdown";
import { STAGE } from "#/pixelslash/content/stage";
import { LOCAL } from "#/pixelslash/paths";
import { ComparePage } from "#/pixelslash/pages/compare";
import { PROMISE } from "#/pixelslash/pages/home";
import { HowItWorksPage } from "#/pixelslash/pages/how-it-works";
import { PricingPage } from "#/pixelslash/pages/pricing";
import { SECTIONS } from "#/shell/sections";

/*
 * The PixelSlash pages as the site builds them, read from dist (`bunx moon run site:test` builds
 * first): on the shell in the PixelSlash section, with their own title, address and h1, the fetched
 * images, the compare matrix, the fetched documents, links that land, no loaded script and the shell's
 * one stylesheet.
 */

const DIST = resolve(import.meta.dirname, "../../dist");

function read(page: string): string {
  const file = resolve(DIST, page);
  if (!existsSync(file)) throw new Error(`No built page at ${file}. Run the build first: bunx moon run site:build.`);
  return readFileSync(file, "utf8");
}

function decode(text: string): string {
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/&#(39|x27);/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** The stylesheets a page links, by their address. */
const stylesheets = (html: string): string[] => [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1] ?? "");

/** Every h1's text in a piece of HTML. */
const headings = (html: string): string[] => [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => decode(m[1] ?? ""));

/** A page's root-relative image sources. */
const images = (html: string): string[] => [...html.matchAll(/<img[^>]*\ssrc="(\/[^"]+)"/g)].map((m) => m[1] ?? "");

/** The h1 a page must carry: the copied component's own, or the home's promise. */
const h1Of = (Page: () => ReactNode): string[] => headings(renderToStaticMarkup(createElement(Page)));

/** A fetched document's first heading as plain text, read straight from the file. */
function firstHeading(markdown: string): string {
  const token = lexer(markdown).find((item) => item.type === "heading");
  return token?.type === "heading" ? plainText(token.tokens) : "";
}

/**
 * The pages served here: the path the ported content names, the built file and the page's h1. A
 * page rendered from a fetched document also names that document.
 */
const SERVED: { path: SitePath; file: string; h1: () => string[]; doc?: Doc }[] = [
  { path: "/", file: "pixelslash.html", h1: () => [PROMISE.text] },
  { path: "/how-it-works", file: "pixelslash/how-it-works.html", h1: () => h1Of(HowItWorksPage) },
  { path: "/compare", file: "pixelslash/compare.html", h1: () => h1Of(ComparePage) },
  { path: "/pricing", file: "pixelslash/pricing.html", h1: () => h1Of(PricingPage) },
  { path: "/security", file: "pixelslash/security.html", h1: () => [firstHeading(securitySource)], doc: SECURITY_DOC },
  {
    path: "/self-host",
    file: "pixelslash/self-host.html",
    h1: () => [firstHeading(selfHostSource)],
    doc: SELF_HOST_DOC,
  },
];

const DOCS = SERVED.flatMap(({ file, doc }) => (doc === undefined ? [] : [{ file, doc }]));

const here = (path: string): string => (path === "/" ? "/pixelslash" : `/pixelslash${path}`);

/** Every link written in the fetched documents. */
const DOC_LINKS = [securitySource, selfHostSource].flatMap((source) => [...source.matchAll(/\]\((https?:[^)\s]+)\)/g)].map((m) => m[1] ?? ""));

/**
 * The off-site origins the pages cite: compare's tool sources from data.json and the links the fetched
 * documents write.
 */
const CITED = new Set(
  [...data.tools.map((tool) => ("src" in tool ? tool.src : "")), ...Object.values(data.links), ...DOC_LINKS]
    .filter((link) => link.startsWith("https:"))
    .map((link) => new URL(link).origin),
);

test("the pages built here are the ones LOCAL names and the docs, and no other PixelSlash page", () => {
  expect(SERVED.map((page) => page.path).toSorted()).toEqual([...LOCAL].toSorted());
  // The docs pages are checked by doc/docs.built.test.tsx.
  const built = globSync(["pixelslash.html", "pixelslash/**/*.html"], { cwd: DIST });
  expect(built.filter((file) => file !== "pixelslash/docs.html" && !file.startsWith("pixelslash/docs/")).toSorted()).toEqual(
    SERVED.map((page) => page.file).toSorted(),
  );
});

describe.each(SERVED)("/pixelslash$path", ({ path, file, h1, doc }) => {
  const html = read(file);
  const entry = PAGES.find((page) => page.to === path);

  test("sits on the shell in the PixelSlash section", () => {
    const classes = html.match(/<html[^>]*\sclass="([^"]*)"/)?.[1]?.split(/\s+/) ?? [];
    expect(classes).toContain(SECTIONS.pixelslash.day);
    expect(html).toContain(`<link rel="icon" href="${SECTIONS.pixelslash.mark}"`);
  });

  test("its canonical address is its own on slashslash.build", () => {
    expect(html).toContain(`<link rel="canonical" href="https://slashslash.build${here(path)}">`);
  });

  test("its title and description are its entry of the ported pages list, or its document's own", () => {
    const meta = doc === undefined ? { title: entry?.title, description: entry?.description?.text } : docPage(doc);
    expect(decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "")).toBe(`${meta.title} | ${SITE_NAME}`);
    expect(decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "")).toBe(meta.description);
  });

  test("has one h1, the page's own", () => {
    const expected = h1();
    expect(expected).toHaveLength(1);
    expect(headings(html)).toEqual(expected);
  });

  test("its group in the site nav marks this page alone as current, if it lists it, and Docs goes to the docs here", () => {
    const nav = html.match(/<nav\b[^>]*aria-label="PixelSlash"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? "";
    const links = [...nav.matchAll(/<a\b([^>]*)>/g)].map((m) => m[1] ?? "");
    const current = links.filter((attrs) => /\saria-current="page"/.test(attrs));
    const listed = SECTIONS.pixelslash.pages.some((page) => page.href === here(path));
    expect(current.map((attrs) => attrs.includes(`href="${here(path)}"`))).toEqual(listed ? [true] : []);
    expect(links.some((attrs) => attrs.includes('href="/pixelslash/docs"'))).toBe(true);
  });
});

test("the home's hero carries the stage's label and sentence", () => {
  const html = read("pixelslash.html");
  // The hero: from the h1 to the slash demo under it.
  const hero = html.slice(html.indexOf("<h1"), html.indexOf('data-testid="slash-demo"'));
  const stage = hero.match(/<p data-testid="stage">([\s\S]*?)<\/p>/)?.[1] ?? "";
  expect(decode(stage)).toBe(`${STAGES[STAGE].label} ${STAGES[STAGE].sentence}`);
});

/** The approved home copy, every line as written (code-style backticks taken out), in page order. */
const HOME_COPY = [
  "See what your change did to the page.",
  "PixelSlash compares two versions of a web page and marks each changed region for a person to accept or reject. It runs on your machine; review runs at pixelslash.dev, or on your own Docker or Cloudflare.",
  "Get started",
  "Hosted review app",
  "Docs",
  "Capture, diff, review.",
  "Nothing leaves your machine until step three.",
  "Capture",
  "Shoots two running URLs in headless Chromium once fonts, images, network and main thread settle. Or bring two PNGs.",
  "Diff",
  "Perceptual diff. Anti-aliasing and sub-pixel noise drop out; a moved block reports as one move.",
  "Review",
  "pixelslash upload sends the shots to a review app. A person accepts or rejects each change.",
  "Changed regions, not pixel counts",
  "Anti-aliasing, faint noise and sub-pixel shifts are told apart from a real change. A block moved 4 px with identical content is one moved region.",
  "One Rust diff engine, compiled to WebAssembly, in the CLI and the review app. No JavaScript fallback.",
  "Shot after the page settles",
  "Waits for fonts, decoded images, network, two animation frames and an idle main thread. Fails at a timeout; never shoots early.",
  "Click, hover, type or advance the paused clock before the shot, so a menu opens the same way each run.",
  "Routes, stories, native screens",
  "A list of paths in one run, or two folders of shots. Every story of a running Storybook 7 or later, read from its index.",
  "Android and iOS PNGs from Maestro or any tool, paired with web shots by name and theme.",
  "Pinned renderer, flaky shots named",
  "pixelslash capture shoots inside a pinned container image and records what rendered each shot.",
  "Each changed shot is shot again. If the two disagree it is flagged flaky, and pixelslash flake names the cause locally.",
  "A person decides; CI waits",
  "j and k move through a build, a accepts, r rejects. pixelslash status --wait holds the CI job until someone has decided.",
  "One commit status and one comment per pull request on GitHub.",
  "Your coding agent reviews too",
  "pixelslash mcp is an MCP server. An agent reads builds and changed shots, then accepts or rejects a change.",
  "Design system and accessibility, both optional",
  "Optional: a local vision model (mlx or ollama) checks each shot against your component images. No judge installed means no violations reported.",
  "Optional: axe-core lists WCAG A and AA violations new on Branch. The exit code does not change.",
  "From npm. The CLI runs on Bun; the Playwright helper runs on Node.",
  "Or run it from a clone with Bun. Comparing two PNGs needs no browser.",
  "Shots go only where you send them",
  "Shots leave your machine only through pixelslash upload or --upload, and only to the server you name.",
  "If a project names its own AI model, the review app sends it crops of changed regions, never a whole shot.",
  "How it works",
  "Security",
];

/** Lines of the home's earlier copy, none of which may come back. */
const OLD_HOME_COPY = [
  "Your pixels stay on your machine.",
  "PixelSlash runs in place of a hosted visual-review service",
  "PixelSlash compares Main and Branch shots",
  "Two pages, one diff",
  "Rust WebAssembly perceptual diff",
  "Three steps, all on your machine",
  "A perceptual diff, clustered into regions you can read.",
  "Install from npm as",
  "in a checkout of",
  "Shots leave the machine only through",
];

test("the home's main shows every line of the approved copy, word for word, and none of the old copy", () => {
  const main = decode(read("pixelslash.html").match(/<main\b[\s\S]*<\/main>/)?.[0] ?? "");
  // A moving cursor: each line must come after the one before it, so a reordered or renamed line fails.
  let at = 0;
  for (const line of HOME_COPY) {
    at = main.indexOf(line, at);
    expect(at, line).toBeGreaterThanOrEqual(0);
    at += line.length;
  }
  for (const line of OLD_HOME_COPY) expect(main, line).not.toContain(line);
});

test("the home shows both demo shots and how it works the report, all served from /pixelslash", () => {
  const expected: [string, string[]][] = [
    ["pixelslash.html", ["/pixelslash/hero/main.png", "/pixelslash/hero/branch.png"]],
    ["pixelslash/how-it-works.html", ["/pixelslash/report.png"]],
  ];
  for (const [file, wanted] of expected) {
    const found = images(read(file));
    for (const src of wanted) {
      expect(found, file).toContain(src);
      expect(existsSync(resolve(DIST, `.${src}`)), src).toBe(true);
    }
  }
});

test("how it works states the figures of the run that made report.png, from its report.json", () => {
  const text = decode(read("pixelslash/how-it-works.html"));
  expect(text).toContain(`shot in Chromium at ${report.width}×${report.height}`);
  expect(text).toContain(`It printed ${report.changedPixels} changed pixels`);
  expect(text).toContain(`pixelslash: ${report.changedPixels} changed pixels`);
  const changes = report.regions.filter((region) => region.kind === "change").length;
  expect(changes).toBeGreaterThan(0);
  expect(text).toContain(`${report.changedPixels} changed pixels and ${changes} changed region${changes === 1 ? "" : "s"}.`);
});

describe.each(DOCS)("$file, rendered from its fetched document", ({ file, doc }) => {
  const html = read(file);

  test("lists every H2 and H3 on the page as a link to that heading, which is there", () => {
    const list = html.match(/<nav\b[^>]*aria-label="On this page"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? "";
    const hrefs = [...list.matchAll(/\shref="#([^"]+)"/g)].map((m) => m[1] ?? "");
    const wanted = doc.headings.filter((heading) => heading.depth <= 3).map((heading) => heading.id);
    expect(wanted.length).toBeGreaterThan(0);
    expect(hrefs).toEqual(wanted);
    for (const id of hrefs) expect(html, id).toContain(` id="${id}"`);
  });

  test("shows the document's words, with no private ticket id", () => {
    const body = decode(html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? html);
    for (const heading of doc.headings) expect(body).toContain(heading.text);
    expect(body).not.toMatch(TICKET_ID);
  });

  test("draws no Copy button, which would need a script these pages do not load", () => {
    expect(html).not.toContain("data-copy-text");
  });
});

test("SECURITY.md's link to the self-host guide lands on the guide here", () => {
  expect(read("pixelslash/security.html")).toContain('href="/pixelslash/self-host"');
});

const rows = (part: string): string[] => [...part.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => m[1] ?? "");

describe("/pixelslash/compare's matrix", () => {
  const html = read("pixelslash/compare.html");
  const table = html.match(/<table[^>]*data-testid="matrix"[^>]*>([\s\S]*?)<\/table>/)?.[1] ?? "";

  test("has one body row per capability in the fetched data", () => {
    const body = [...table.matchAll(/<tbody[^>]*>([\s\S]*?)<\/tbody>/g)].flatMap((m) => rows(m[1] ?? ""));
    const capabilities = body.filter((row) => !row.includes('scope="rowgroup"'));
    expect(capabilities.length).toBeGreaterThan(0);
    expect(capabilities).toHaveLength(data.rows.length);
  });

  test("has a header cell for the label and each tool, PixelSlash included", () => {
    const head = rows(table.match(/<thead[^>]*>([\s\S]*?)<\/thead>/)?.[1] ?? "");
    expect(head).toHaveLength(1);
    expect([...(head[0] ?? "").matchAll(/<th[\s>]/g)]).toHaveLength(data.tools.length + 1);
  });
});

const ALLOWED_ORIGINS = new Set(["https://github.com", "https://slashslash.build"]);

/** Whether an external http(s) URL is allowed on a PixelSlash page (GitHub, slashslash.build, cited docs, or hosted review app root). */
function isAllowedExternal(ref: string): boolean {
  const { origin, pathname } = new URL(ref);
  return ALLOWED_ORIGINS.has(origin) || CITED.has(origin) || (origin === "https://pixelslash.dev" && pathname === "/");
}

/** What is wrong with one href or src on a PixelSlash page: a /pixelslash path not in dist, or an origin not cited. */
function refProblem(file: string, ref: string): string[] {
  if (ref.startsWith("/")) {
    const path = ref.split(/[?#]/)[0] ?? "";
    const exists = [path, `${path}.html`, `${path}/index.html`].some((f) => existsSync(resolve(DIST, `.${f}`)));
    // The shell's own links (the suite home, the other tools, /developers) reach pages this app
    // has not built yet; the link check (site/src/content/links.built.test.ts) holds those to PAGES.
    return path.startsWith("/pixelslash") && !exists ? [`${file} links ${ref}, which is not in dist`] : [];
  }
  if (!/^https?:/.test(ref)) return [];
  return isAllowedExternal(ref) ? [] : [`${file} links ${ref}`];
}

describe("every PixelSlash page", () => {
  test("names only files that exist here, and links no doc or marketing subpaths on pixelslash.dev", () => {
    for (const { file } of SERVED) {
      const html = read(file);
      expect([...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].flatMap(([, ref = ""]) => refProblem(file, ref))).toEqual([]);
      // Every PixelSlash doc/marketing page is served here now; only the hosted review app root (https://pixelslash.dev) is external.
      expect(html, file).not.toMatch(/href="https?:\/\/pixelslash\.dev\/[^"]/);
    }
  });

  test("loads no script: the layout's two inline scripts import nothing, React included", () => {
    for (const { file } of SERVED) {
      const html = read(file);
      expect(html, file).not.toMatch(/<script[^>]*\ssrc=/);
      expect(html, file).not.toMatch(/<link[^>]*rel="modulepreload"/);
      for (const [, body] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) expect(body, file).not.toMatch(/\bimport\s*[{(*"'\w]/);
    }
  });

  test("links exactly the shell's stylesheet, the one the 404 page links", () => {
    const shell = stylesheets(read("404.html"));
    expect(shell).toHaveLength(1);
    for (const { file } of SERVED) expect(stylesheets(read(file)), file).toEqual(shell);
  });
});
