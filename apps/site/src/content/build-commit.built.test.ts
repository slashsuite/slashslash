import { existsSync, globSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { UNSTAMPED } from "./build-commit";

/** The built site to check. */
const DIST = resolve(import.meta.dirname, "../../dist");

const pages = (): string[] => {
  if (!existsSync(resolve(DIST, "404.html"))) throw new Error(`No built page in ${DIST}. Run the build first: bun run build.`);
  return globSync("**/*.html", { cwd: DIST }).toSorted();
};

describe("built pages", () => {
  test("every page carries one unstamped build-commit meta in its head", () => {
    const wrong = pages().flatMap((page) => {
      const html = readFileSync(resolve(DIST, page), "utf8");
      const metas = [...html.matchAll(/<meta name="build-commit" content="([^"]*)"\s*\/?>/g)];
      if (metas.length !== 1) return [`${page}: ${metas.length} build-commit metas`];
      const [meta] = metas;
      const value = meta?.[1] ?? "";
      if (value !== UNSTAMPED) return [`${page}: "${value}", so the cached build names a commit`];
      const headEnd = html.indexOf("</head>");
      if ((meta?.index ?? Infinity) > headEnd) return [`${page}: meta outside the head`];
      return [];
    });
    expect(pages().length).toBeGreaterThan(0);
    expect(wrong).toEqual([]);
  });
});
