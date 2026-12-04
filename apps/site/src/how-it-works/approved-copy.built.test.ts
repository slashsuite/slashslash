import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

/*
 * The approved copy for /how-it-works, checked word for word against the built page (`bunx moon run site:test`
 * builds first). The expected words come from Draft A in docs/copy/how-it-works.md, the file the copy was
 * approved in, and never from the content modules, so a wording change on either side fails here. The check
 * runs both ways: every line of the draft is on the page in order, and every block of text in the page's main
 * content is a line or heading of the draft, apart from the storybook's controls and the words of its drawing.
 */

const DIST = resolve(import.meta.dirname, "../../dist");
const COPY = resolve(import.meta.dirname, "../../../../docs/copy/how-it-works.md");

function html(): string {
  const path = resolve(DIST, "how-it-works.html");
  if (!existsSync(path)) throw new Error(`No built page at ${path}. Run the build first: bunx moon run site:build.`);
  return readFileSync(path, "utf8");
}

/** Escapes undone, spaces folded. */
function unescape(text: string): string {
  return text
    .replaceAll("&#39;", "'")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** Markup with scripts, styles and React's empty text-join comments dropped. */
const stripped = (markup: string): string => markup.replace(/<(script|style|template)[\s\S]*?<\/\1>/g, " ").replace(/<!--[\s\S]*?-->/g, "");

/** Code spans and links sit inside a sentence, so their tags add no space; other closing inline tags neither. */
const glued = (markup: string): string =>
  markup
    .replace(/<\/?(a|code)\b[^>]*>/g, "")
    .replace(/<\/(span|strong|em)>/g, "")
    .replace(/<(span|strong|em)\b[^>]*>/g, "");

/** The page's visible body text: tags and scripts dropped, escapes undone, spaces folded. */
function words(page: string): string {
  // From the body on: the head's title repeats the headline, and must not stand in for the h1.
  return unescape(glued(stripped(page.slice(page.indexOf("<body")))).replace(/<[^>]+>/g, " "));
}

/**
 * The page's main content as blocks of text, without what is not prose: the storybook's drawing and the list of
 * its words, its buttons, its scene counter and its product chips. Attributes, aria-* included, are never text.
 */
function blocks(page: string): string[] {
  const start = page.indexOf("<main");
  const end = page.indexOf("</main>");
  if (start < 0 || end < start) throw new Error("No <main> on the built page");
  const main = stripped(page.slice(start, end))
    .replace(/<svg\b[\s\S]*?<\/svg>/g, " ")
    .replace(/<ul\b[^>]*data-storybook-labels[\s\S]*?<\/ul>/g, " ")
    .replace(/<ul\b[^>]*class="sb-tools"[\s\S]*?<\/ul>/g, " ")
    .replace(/<button\b[\s\S]*?<\/button>/g, " ")
    .replace(/<span\b[^>]*class="sb-chapter-pill"[\s\S]*?<\/span>/g, " ");
  return glued(main)
    .split(/<[^>]+>/)
    .map(unescape)
    .filter((text) => text !== "");
}

/** The en dash and the em dash, written by code point so this file carries neither. */
const LONG_DASHES = new RegExp(`[${String.fromCodePoint(0x2013, 0x2014)}]`);

/** One line of the draft as the page shows it: list marker, emphasis and link brackets dropped. */
type CopyLine = {
  text: string;
  /** A line that opens with a bold lead such as **Muse.**: the lead without its full stop, and the rest. */
  lead?: { name: string; rest: string };
  /** The product names the line links, written [Name] in the draft. */
  links: string[];
};

type Draft = {
  headline: string;
  description: string;
  /** Every line from the Hero on that is not a heading, in order. */
  lines: CopyLine[];
  /** Every heading from the Hero on, without its marks, and a scene's without its "Scene N. ". */
  headings: string[];
  /** Each scene as the filmstrip lists it for readers without scripts: its title, a colon, its caption. */
  filmstrip: string[];
  /** The Meet the team lines. */
  team: CopyLine[];
  /** The Five stages lines. */
  stages: CopyLine[];
};

/** The lines of the Draft A section of the copy file, without its own heading. */
function draftASection(): string[] {
  const all = readFileSync(COPY, "utf8").split("\n");
  const from = all.indexOf("### Draft A");
  const to = all.findIndex((line, index) => index > from && line.startsWith("### Draft "));
  if (from < 0 || to < 0) throw new Error(`No Draft A section in ${COPY}`);
  return all.slice(from + 1, to);
}

/** The value of a "Name: value" field line in the draft. */
function draftField(draft: string[], name: string): string {
  const line = draft.find((l) => l.startsWith(`${name}: `));
  if (line === undefined) throw new Error(`No "${name}:" line in Draft A`);
  return line.slice(name.length + 2).trim();
}

/** One prose line of the draft as the page shows it. */
function copyLine(line: string): CopyLine {
  const links = [...line.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1] ?? "");
  const plain = line
    .replace(/^[-*]\s+/, "")
    .replace(/^Button:\s+/, "")
    .replace(/\[([^\]]+)\]/g, "$1");
  const lead = plain.match(/^\*\*([^*]+?)\.\*\*\s+(.*)$/);
  return {
    text: plain.replace(/\*\*|__|(?<![\w*])[*_](?=\S)|(?<=\S)[*_](?![\w*])/g, ""),
    links,
    ...(lead ? { lead: { name: lead[1] ?? "", rest: (lead[2] ?? "").replaceAll("**", "") } } : {}),
  };
}

/** Adds one prose line to the draft, and to the filmstrip, team or stages list its section puts it in. */
function collect(result: Draft, copy: CopyLine, section: string, scene: string): void {
  result.lines.push(copy);
  if (scene !== "") result.filmstrip.push(`${scene}: ${copy.text}`);
  if (section === "Meet the team") result.team.push(copy);
  if (section === "Five stages") result.stages.push(copy);
}

function draftA(): Draft {
  const draft = draftASection();
  const hero = draft.indexOf("#### Hero");
  if (hero < 0) throw new Error("No #### Hero in Draft A");
  const result: Draft = {
    headline: draftField(draft, "Headline"),
    description: draftField(draft, "Share card description"),
    lines: [],
    headings: [],
    filmstrip: [],
    team: [],
    stages: [],
  };
  let section = "";
  let scene = "";
  for (const raw of draft.slice(hero)) {
    const line = raw.trim();
    if (line === "") continue;
    const heading = line.match(/^#+\s+(.*)$/);
    if (heading) {
      const title = (heading[1] ?? "").replace(/^Scene \d+\.\s+/, "");
      if (line.startsWith("#### ")) section = title;
      scene = line.startsWith("##### ") ? title : "";
      result.headings.push(title);
      continue;
    }
    collect(result, copyLine(line), section, scene);
  }
  return result;
}

/** Headings that name a part of the copy file and are not shown on the page. */
const UNSHOWN_HEADINGS = new Set(["Hero", "Filmstrip", "Close"]);

/** Meet the team: each role card's id and image path, which the draft does not carry. */
const ROLE_IMAGES: Record<string, string> = {
  muse: "/how-it-works/muse.webp",
  architect: "/how-it-works/architect.webp",
  builder: "/how-it-works/builder.webp",
  reviewer: "/how-it-works/skeptical-reviewer.webp",
  sentinel: "/how-it-works/sentinel.webp",
};

/** The markup of the first `<li>` carrying `attribute`. */
function item(page: string, attribute: string): string {
  const match = page.match(new RegExp(`<li[^>]*${attribute}[\\s\\S]*?</li>`));
  if (!match) throw new Error(`No list item with ${attribute}`);
  return match[0];
}

/** The markup of the `<ul>` carrying `data-list="name"`. */
function list(page: string, name: string): string {
  const match = page.match(new RegExp(`<ul[^>]*data-list="${name}"[\\s\\S]*?</ul>`));
  if (!match) throw new Error(`No list ${name}`);
  return match[0];
}

describe("the approved copy, word for word on /how-it-works", () => {
  const page = html();
  const body = words(page);
  const draft = draftA();

  test("the copy file's Draft A reads as expected", () => {
    expect(draft.lines.length).toBeGreaterThan(30);
    expect(draft.filmstrip).toHaveLength(9);
    expect(draft.team).toHaveLength(Object.keys(ROLE_IMAGES).length);
    expect(draft.stages).toHaveLength(5);
  });

  test("the h1 is the headline, once", () => {
    const h1s = [...page.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => unescape((m[1] ?? "").replace(/<[^>]+>/g, "")));
    expect(h1s).toEqual([draft.headline]);
  });

  test("the title and the meta description are the headline and the share card description", () => {
    expect(unescape(page.match(/<title>([^<]*)<\/title>/)?.[1] ?? "")).toBe(`${draft.headline} | slashslash.build`);
    expect(unescape(page.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "")).toBe(draft.description);
  });

  test("every line of the copy is on the page, in order", () => {
    let from = 0;
    for (const line of draft.lines) {
      // A role card shows its bold lead as the card's name, apart from the line, and without the full stop.
      const forms = [line.text].concat(line.lead ? [`${line.lead.name} ${line.lead.rest}`] : []);
      const at = Math.min(...forms.map((form) => body.indexOf(form, from)).filter((index) => index > -1));
      expect(Number.isFinite(at), line.text).toBe(true);
      from = at + 1;
    }
  });

  test("the page's main content says nothing the copy file does not", () => {
    const allowed = new Set([
      ...draft.headings,
      ...draft.filmstrip,
      ...draft.lines.flatMap((line) => [line.text].concat(line.lead ? [line.lead.name, line.lead.rest] : [])),
    ]);
    expect(blocks(page).filter((text) => !allowed.has(text))).toEqual([]);
  });

  test("each role card carries its image in dist/, non-empty alt text, and its line from the copy", () => {
    for (const { lead } of draft.team) {
      if (lead === undefined) throw new Error("A Meet the team line has no bold name");
      const id = lead.name.toLowerCase();
      const image = ROLE_IMAGES[id];
      expect(image, `image for ${id}`).toBeDefined();
      const markup = item(page, `data-role="${id}"`);
      expect(markup, id).toContain(`src="${image}"`);
      const alt = markup.match(/alt="([^"]+)"/)?.[1] ?? "";
      expect(alt.length, `${id} alt`).toBeGreaterThan(10);
      expect(existsSync(resolve(DIST, (image ?? "").slice(1))), image).toBe(true);
      const text = words(`<body>${markup}`);
      for (const field of [lead.name, lead.rest]) expect(text, `${id}: ${field}`).toContain(field);
    }
  });

  test("each stage links its product names to their pages", () => {
    const items = list(page, "stages").split("</li>");
    for (const { lead, links } of draft.stages) {
      if (lead === undefined) throw new Error("A Five stages line has no bold name");
      const markup = items.find((li) => li.includes(`>${lead.name}.</strong>`)) ?? "";
      const hrefs = [...markup.matchAll(/<a[^>]*href="([^"]*)"/g)].map((m) => m[1]);
      expect(hrefs, lead.name).toEqual(links.map((name) => `/${name.toLowerCase()}`));
    }
  });

  test("every heading of the copy is on the page, as often as the copy has it", () => {
    const shown = blocks(page);
    for (const heading of new Set(draft.headings)) {
      if (UNSHOWN_HEADINGS.has(heading)) continue;
      const wanted = draft.headings.filter((h) => h === heading).length;
      // A scene's title shows in the filmstrip as the start of its "Title: caption" line.
      const found = shown.filter((text) => text === heading || text.startsWith(`${heading}: `)).length;
      expect(found, heading).toBeGreaterThanOrEqual(wanted);
    }
  });

  test("the close leads on to the products", () => {
    expect(page).toMatch(/<a[^>]*href="\/#tools"[^>]*>[\s\S]*?Meet the products/);
  });

  test("keeps developer jargon, long dashes, and banned names off /how-it-works", () => {
    expect(page).not.toMatch(LONG_DASHES);
    expect(page).not.toMatch(/tesla|whatsapp/i);
    expect(body).not.toMatch(/\b(worktree|git|spinoff|className|origin\/main|cargo|polling|repositories|self-hosted)\b/i);
  });
});
