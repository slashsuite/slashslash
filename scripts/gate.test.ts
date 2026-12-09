import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// gate.json lists the gate steps of ci.yml so the gate can run outside CI. This keeps the two equal.

const root = join(import.meta.dir, "..");
const read = (path: string): string => readFileSync(join(root, path), "utf8");

type Step = { run?: unknown; uses?: unknown; with?: unknown };

const stepsOf = (doc: unknown, path: string[]): Step[] => {
  let node: unknown = doc;
  for (const key of path) {
    if (typeof node !== "object" || node === null) throw new Error(`no ${path.join(".")}`);
    node = (node as Record<string, unknown>)[key];
  }
  if (!Array.isArray(node)) throw new Error(`no ${path.join(".")}`);
  return node as Step[];
};

// A run: step gives its line. The local Playwright action gives the single-line run: steps of its
// action.yml (the browser install), run from its working-directory. Its multi-line steps read runner
// variables or install system libraries with sudo, which the gate leaves to CI.
const expectedRuns = (ciText: string, readAction: (path: string) => string): string[] => {
  const runs: string[] = [];
  for (const step of stepsOf(Bun.YAML.parse(ciText), ["jobs", "gate", "steps"])) {
    if (typeof step.run === "string") {
      if (step.uses === undefined && !("if" in step)) runs.push(step.run.trim());
      continue;
    }
    if (typeof step.uses !== "string" || !step.uses.startsWith("./")) continue;
    const action: unknown = Bun.YAML.parse(readAction(join(step.uses, "action.yml")));
    const dir = (step.with as Record<string, unknown> | undefined)?.["working-directory"];
    for (const inner of stepsOf(action, ["runs", "steps"])) {
      if (typeof inner.run !== "string" || inner.run.trim().includes("\n")) continue;
      runs.push(typeof dir === "string" ? `cd ${dir} && ${inner.run.trim()}` : inner.run.trim());
    }
  }
  return runs;
};

const gate = (): { name: string; run: string; env?: Record<string, string> }[] => {
  const parsed: unknown = JSON.parse(read("gate.json"));
  return stepsOf(parsed, ["steps"]) as { name: string; run: string; env?: Record<string, string> }[];
};

describe("gate.json", () => {
  const ci = read(".github/workflows/ci.yml");

  test("runs the steps of the ci.yml gate job, in order", () => {
    expect(gate().map((s) => s.run)).toEqual(expectedRuns(ci, read));
  });

  test("fails when one run: line in ci.yml changes", () => {
    const changed = ci.replace("- run: bunx knip", "- run: bunx knip --strict");
    expect(changed).not.toBe(ci);
    expect(gate().map((s) => s.run)).not.toEqual(expectedRuns(changed, read));
  });

  test("sets MOON_BASE on every moon step", () => {
    for (const step of gate().filter((s) => s.run.includes("bunx moon"))) {
      expect(step.env?.["MOON_BASE"]).toBe("origin/main");
    }
  });

  test("never targets the live site or deploys", () => {
    const text = read("gate.json");
    for (const word of ["SMOKE_BASE_URL", "wrangler", "deploy"]) expect(text).not.toContain(word);
  });
});
