import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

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
});

type Step = Record<string, unknown>;

const record = (value: unknown): Step => {
  if (!isRecord(value)) throw new Error("expected a mapping");
  return value;
};

const workflow = (name: string) => record(Bun.YAML.parse(read(`.github/workflows/${name}.yml`)));
const job = (doc: Step, name: string) => record(record(doc["jobs"])[name]);

// Only stub shell commands. Action expansion is covered by the parity check above.
const simulate = (plan: Step, exits: Record<string, number>): number => {
  for (const step of list(plan, ["steps"])) {
    const run = str(step["run"]);
    if (!run) continue;
    const exit = exits[run] ?? 0;
    if (!exit) continue;
    // Fail closed if a stubbed command starts depending on Actions expressions.
    expect(step["if"]).toBeUndefined();
    for (const scope of [plan, step]) expect(["undefined", "boolean"]).toContain(typeof scope["continue-on-error"]);
    if (step["continue-on-error"] !== true) return plan["continue-on-error"] === true ? 0 : exit;
  }
  return 0;
};

describe("dependency reporting", () => {
  const ci = job(workflow("ci"), "gate");
  const audit = workflow("audit");
  const report = job(audit, "audit");
  const advisory = { "bun run audit": 1 };

  for (const [name, plan] of [
    ["PR", ci],
    ["local", record(JSON.parse(read("gate.json")))],
  ] as const) {
    test(`${name} skips audit but blocks on failed tests`, () => {
      const runs = list(plan, ["steps"]).map((step) => str(step["run"]));
      expect(simulate(plan, advisory)).toBe(0);
      expect(runs.join("\n")).not.toMatch(/\baudit\b/);
      expect(runs).toContain("bun install --frozen-lockfile");
      expect(simulate(plan, { "bunx moon run --concurrency 3 :lint :typecheck :build :test": 2 })).toBe(2);
      expect(simulate(plan, { "bunx moon run site:e2e": 3 })).toBe(3);
    });
  }

  test("daily and manual runs on main surface audit failures", () => {
    expect(audit["on"]).toEqual({ schedule: [{ cron: "37 5 * * *" }], workflow_dispatch: null });
    expect(audit["permissions"]).toEqual({ contents: "read" });
    expect(report["if"]).toBe("github.ref == 'refs/heads/main'");
    const steps = list(report, ["steps"]);
    const setup = list(ci, ["steps"]);
    expect(steps[0]?.["uses"]).toBe(setup[0]?.["uses"]);
    expect(steps[1]).toEqual(setup[1]);
    expect(steps.slice(2)).toEqual([{ run: "bun install --frozen-lockfile" }, { name: "audit", run: "bun run audit" }]);
    expect(simulate(report, advisory)).toBe(1);
  });
});
