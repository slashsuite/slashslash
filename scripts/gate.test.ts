import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// gate.json lists the gate steps of ci.yml so the gate can run outside CI. This keeps the two equal.

const root = join(import.meta.dir, "..");
const read = (path: string): string => readFileSync(join(root, path), "utf8");

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

const list = (doc: unknown, path: string[]): Record<string, unknown>[] => {
  let node: unknown = doc;
  for (const key of path) node = isRecord(node) ? node[key] : undefined;
  if (!Array.isArray(node)) throw new Error(`no ${path.join(".")}`);
  return node.filter(isRecord);
};

const str = (v: unknown): string | undefined => (typeof v === "string" ? v.trim() : undefined);

// The local Playwright action gives the single-line run: steps of its action.yml (the browser
// install), run from its working-directory. Its multi-line steps read runner variables or install
// system libraries with sudo, which the gate leaves to CI.
const actionRuns = (step: Record<string, unknown>, readAction: (path: string) => string): string[] => {
  const uses = str(step["uses"]);
  if (uses === undefined || !uses.startsWith("./")) return [];
  const dir = isRecord(step["with"]) ? str(step["with"]["working-directory"]) : undefined;
  return list(Bun.YAML.parse(readAction(join(uses, "action.yml"))), ["runs", "steps"])
    .map((inner) => str(inner["run"]))
    .filter((run): run is string => run !== undefined && !run.includes("\n"))
    .map((run) => (dir === undefined ? run : `cd ${dir} && ${run}`));
};

// A run: step gives its line; a local action gives its own run: lines.
const expectedRuns = (ciText: string, readAction: (path: string) => string): string[] =>
  list(Bun.YAML.parse(ciText), ["jobs", "gate", "steps"]).flatMap((step) => {
    const run = str(step["run"]);
    return run === undefined ? actionRuns(step, readAction) : [run];
  });

type GateStep = { run: string; env: Record<string, unknown> };

const gate = (): GateStep[] =>
  list(JSON.parse(read("gate.json")) as unknown, ["steps"]).map((s) => ({
    run: str(s["run"]) ?? "",
    env: isRecord(s["env"]) ? s["env"] : {},
  }));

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
      expect(step.env["MOON_BASE"]).toBe("origin/main");
    }
  });

  test("never targets the live site or deploys", () => {
    const text = read("gate.json");
    for (const word of ["SMOKE_BASE_URL", "wrangler", "deploy"]) expect(text).not.toContain(word);
  });
});
