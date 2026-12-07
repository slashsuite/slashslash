import { describe, expect, test } from "bun:test";
import { checkWorkflow } from "./check-workflows";

const wf = (on: string, runsOn: string): string => `name: t\non:\n${on}\njobs:\n  j:\n    runs-on: ${runsOn}\n    steps:\n      - run: echo\n`;

const call = (input: string): string => `on: push\njobs:\n  j:\n    uses: o/r/.github/workflows/x.yml@main\n    with:\n${input}`;

describe("check-workflows", () => {
  test("accepts a hosted runner and the allowed triggers", () => {
    const on = '  push:\n  pull_request:\n  workflow_dispatch:\n  workflow_call:\n  schedule:\n    - cron: "0 0 * * *"';
    expect(checkWorkflow("a.yml", wf(on, "ubuntu-latest"))).toEqual([]);
  });

  test("accepts a bare string trigger", () => {
    expect(checkWorkflow("a.yml", "name: t\non: push\njobs:\n  j:\n    runs-on: ubuntu-latest\n")).toEqual([]);
  });

  test.each(["[ubuntu-latest]", "ubuntu-24.04", "ubuntu-24.04-arm", "windows-2025", "windows-11-arm", "macos-15-intel", "macos-latest-xlarge"])(
    "accepts GitHub's own runner %s",
    (runsOn) => {
      expect(checkWorkflow("a.yml", wf("  push:", runsOn))).toEqual([]);
    },
  );

  test.each([
    "proxmox",
    "self-hosted",
    "[self-hosted, linux]",
    "[linux, gpu]",
    "gpu",
    "ubuntu-gpu",
    "ubuntu-latest-gpu",
    "[ubuntu-latest, gpu]",
    "[]",
    "{group: x}",
    "{group: x, labels: ubuntu-latest}",
    "${{ vars.RUNNER }}",
    "",
  ])("refuses the runner '%s'", (runsOn) => {
    expect(checkWorkflow("a.yml", wf("  push:", runsOn))).toHaveLength(1);
  });

  test("holds a reusable workflow's runs-on input to the same rule", () => {
    expect(checkWorkflow("a.yml", call("      paths: src"))).toEqual([]);
    expect(checkWorkflow("a.yml", call("      runs-on: ubuntu-latest"))).toEqual([]);
    expect(checkWorkflow("a.yml", call("      runs-on: gpu"))).toHaveLength(1);
    expect(checkWorkflow("a.yml", call("      runs-on: '[\"self-hosted\"]'"))).toHaveLength(1);
  });

  test.each(["pull_request_target", "workflow_run", "issue_comment", "pull_request_review_comment"])("refuses the %s trigger", (trigger) => {
    const failures = checkWorkflow("a.yml", wf(`  push:\n  ${trigger}:`, "ubuntu-latest"));
    expect(failures).toEqual([`a.yml: triggers on ${trigger}`]);
  });
});
