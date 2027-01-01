/**
 * Writes BUILD_COMMIT into the build-commit meta of every page in dist/. The Deploy workflow runs it after the
 * moon build, so the cached build names no commit. Every page is checked before any is written.
 */
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { stampCommit } from "../src/content/build-commit";

const DIST = resolve(import.meta.dirname, "../dist");
const commit = process.env["BUILD_COMMIT"] ?? "";

const stamped = globSync("**/*.html", { cwd: DIST }).map((page) => {
  const path = resolve(DIST, page);
  try {
    return { path, html: stampCommit(readFileSync(path, "utf8"), commit) };
  } catch (error) {
    throw new Error(`stamp-commit: ${page}`, { cause: error });
  }
});
if (stamped.length === 0) throw new Error(`stamp-commit: no built page in ${DIST}. Run the build first.`);
for (const { path, html } of stamped) writeFileSync(path, html);
console.log(`stamped ${stamped.length} pages with ${commit}`);
