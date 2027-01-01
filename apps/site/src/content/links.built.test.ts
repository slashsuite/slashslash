import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { SITE_URL } from "#/content/site";

/** The built site to check. */
const DIST = resolve(import.meta.dirname, "../../dist");

/**
 * Dead internal links written in PixelSlash's fetched content (.sources, public/pixelslash), which this repo cannot fix,
 * as `<built page> <href>` with the reason. A dead link written in this repo's own files is fixed, never listed here.
 */
const EXCEPTIONS: ReadonlyMap<string, string> = new Map();

const pages = (): string[] => {
  if (!["404.html", "index.html"].some((file) => existsSync(resolve(DIST, file))))
    throw new Error(`No built page in ${DIST}. Run the build first: bun run build.`);
  return globSync("**/*.html", { cwd: DIST }).toSorted();
};

const html = (page: string): string => readFileSync(resolve(DIST, page), "utf8");

/** Attribute values as written, with the entities Astro and React escape undone. */
const attrs = (source: string, name: string): string[] =>
  [...source.matchAll(new RegExp(`\\s${name}="([^"]*)"`, "g"))].map((m) => (m[1] ?? "").replaceAll("&amp;", "&").replaceAll("&#38;", "&"));

/** A percent-decoded part of an href, or undefined when its escapes are malformed (the link then counts as dead). */
function decode(part: string): string | undefined {
  try {
    return decodeURIComponent(part);
  } catch {
    return undefined;
  }
}

/** The built page a site path serves, or the file in dist/ it names, or undefined when neither exists. */
function target(path: string): string | undefined {
  const decoded = decode(path);
  if (decoded === undefined) return undefined;
  const clean = decoded.replace(/^\/+/, "").replace(/\/+$/, "");
  const candidates = clean === "" ? ["index.html"] : [`${clean}.html`, `${clean}/index.html`, clean];
  return candidates.find((file) => existsSync(resolve(DIST, file)) && statSync(resolve(DIST, file)).isFile());
}

/** A link to this site: a path or an #anchor, not a protocol-relative address. */
const isInternal = (href: string): boolean => (href.startsWith("/") || href.startsWith("#")) && !href.startsWith("//");

/** Whether an internal href on a page reaches a built file and, when it has an #anchor, an id on it. */
function resolves(page: string, href: string, idsOf: (page: string) => Set<string>): boolean {
  const [rest = "", hash] = href.split("#", 2);
  const path = rest.split("?", 1)[0] ?? "";
  const file = path === "" ? page : target(path);
  if (file === undefined) return false;
  return !hash || (file.endsWith(".html") && idsOf(file).has(decode(hash) ?? ""));
}

/** Drops inert UISlash story preview subtrees whose sample links (e.g. #quotes, /privacy) are non-interactive illustrations. */
function stripInertPreviews(source: string): string {
  const marker = /<div\b[^>]*\bdata-uislash-preview="[^"]*"[^>]*>/g;
  const tag = /<\/?div\b[^>]*>/g;
  let out = "";
  let cursor = 0;
  for (let match = marker.exec(source); match !== null; match = marker.exec(source)) {
    out += source.slice(cursor, match.index);
    let depth = 1;
    tag.lastIndex = match.index + match[0].length;
    while (depth > 0) {
      const next = tag.exec(source);
      if (next === null) break;
      depth += next[0].startsWith("</") ? -1 : 1;
    }
    cursor = depth === 0 ? tag.lastIndex : source.length;
    marker.lastIndex = cursor;
  }
  return out + source.slice(cursor);
}

/** Every internal href on every built page that does not resolve, as `<page> <href>`. */
function deadLinks(): string[] {
  const ids = new Map<string, Set<string>>();
  const idsOf = (page: string): Set<string> => {
    let found = ids.get(page);
    if (!found) ids.set(page, (found = new Set(attrs(html(page), "id"))));
    return found;
  };
  return pages().flatMap((page) =>
    attrs(stripInertPreviews(html(page)), "href")
      .filter((href) => isInternal(href) && !resolves(page, href, idsOf))
      .map((href) => `${page} ${href}`),
  );
}

/** Whether an internal src names a file in dist/. */
function served(src: string): boolean {
  const path = decode(src.split(/[?#]/, 1)[0] ?? "");
  return path !== undefined && (statSync(resolve(DIST, path.slice(1)), { throwIfNoEntry: false })?.isFile() ?? false);
}

/** Keep asset tags while skipping comments and raw script or style text. */
function markup(page: string): string {
  return html(page)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/g, "$1");
}

const RESOURCE_LINKS = new Set(["stylesheet", "icon", "preload", "modulepreload", "prefetch", "manifest"]);

/** Asset references in the emitted tags, including the modules Astro loads to hydrate islands. */
function resources(source: string): string[] {
  return [...source.matchAll(/<(astro-island|audio|embed|iframe|img|link|object|script|source|track|video)\b[^>]*>/g)].flatMap(([tag, name]) => {
    switch (name) {
      case "astro-island":
        return attrs(tag, "component-url").concat(attrs(tag, "renderer-url"));
      case "link":
        return attrs(tag, "rel").some((rel) => RESOURCE_LINKS.has(rel)) ? attrs(tag, "href") : [];
      case "object":
        return attrs(tag, "data");
      case "video":
        return attrs(tag, "src").concat(attrs(tag, "poster"));
      default:
        return attrs(tag, "src");
    }
  });
}

/** Every `url()` and `@import` address in a stylesheet, outside its comments. */
function cssResources(css: string): string[] {
  const reference = /(?:\burl\(\s*|@import\s*(?=["']))(?:"([^"]*)"|'([^']*)'|([^\s"')]+))/gi;
  return [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(reference)].map((m) => m[1] ?? m[2] ?? m[3] ?? "");
}

/** The references in a built file that do not name a file in dist/, each once. */
function notLocal(file: string, references: string[]): string[] {
  const base = new URL(file, SITE_URL);
  const missing = references.filter((reference) => {
    if (reference === "about:blank" || reference.startsWith("data:")) return false;
    const url = URL.parse(reference, base);
    return !url || url.origin !== base.origin || !served(url.pathname);
  });
  return [...new Set(missing)];
}

test("every built page references only local files for its HTML assets", () => {
  for (const page of pages()) expect(notLocal(page, resources(markup(page))), page).toEqual([]);
});

test("cssResources reads each form of url() and @import, and skips comments", () => {
  const css = `@import "a.css";@import 'b.css';@import url(c.css);/* url(no.png) */
    p{background:url( "d(1).png" ),URL('e.png'),url(f.png)}`;
  expect(cssResources(css)).toEqual(["a.css", "b.css", "c.css", "d(1).png", "e.png", "f.png"]);
});

test("every built stylesheet references only local files", () => {
  const sheets = globSync("**/*.css", { cwd: DIST });
  expect(sheets.length).toBeGreaterThan(0);
  for (const sheet of sheets) expect(notLocal(sheet, cssResources(readFileSync(resolve(DIST, sheet), "utf8"))), sheet).toEqual([]);
});

test("every built page declares its language and gives each image an alt attribute", () => {
  for (const page of pages()) {
    const source = markup(page);
    expect(source, page).toMatch(/<html\b[^>]*\slang="[^"]+"/);
    const imagesWithoutAlt = [...source.matchAll(/<img\b[^>]*>/g)].map(([tag]) => tag).filter((tag) => attrs(tag, "alt").length === 0);
    expect(imagesWithoutAlt, page).toEqual([]);
  }
});

describe("internal links", () => {
  test("every internal href and #anchor on every built page resolves", () => {
    expect(deadLinks().filter((link) => !EXCEPTIONS.has(link))).toEqual([]);
  });

  test("every exception is still a dead link", () => {
    const dead = new Set(deadLinks());
    for (const link of EXCEPTIONS.keys()) expect(dead.has(link), link).toBe(true);
  });
});
