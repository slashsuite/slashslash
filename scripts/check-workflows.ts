#!/usr/bin/env bun
// Keeps CI safe for a public repository.
//
// Usage: bun scripts/check-workflows.ts <file.yml>...
//
// A public repository runs a fork's pull request on our workflows, so:
//   - no job may run on a self-hosted runner: its `runs-on` must be one of GitHub's hosted labels, as a
//     string or a list of one. Any other label, a runner group or an expression could name a runner of
//     ours; a job that calls a reusable workflow (`uses:`) is held to the same rule on its
//     `with: runs-on:` input when it gives one, and
//   - no workflow may trigger on anything but push, pull_request, workflow_dispatch, workflow_call or
//     schedule (never pull_request_target, workflow_run, issue_comment or any other trigger a fork can
//     drive with more than a read-only token).
// Exits 1 if any rule fails.
import { basename } from "node:path";

// `schedule` runs only on the default branch, as the repository's own code, so no fork can drive it.
const ALLOWED_TRIGGERS = new Set(["push", "pull_request", "workflow_dispatch", "workflow_call", "schedule"]);

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function triggers(on: unknown): string[] {
  if (typeof on === "string") return [on];
  if (Array.isArray(on)) return on.map(String);
  if (isRecord(on)) return Object.keys(on);
  return [];
}

/** GitHub's hosted labels: the system, `latest` or a version, then the machine (`ubuntu-24.04-arm`). */
const HOSTED_LABEL = /^(ubuntu|windows|macos)-(latest|\d+(\.\d+)?)(-(arm|intel|large|xlarge))?$/;

function isHosted(runsOn: unknown): boolean {
  const labels: unknown[] = Array.isArray(runsOn) ? runsOn : [runsOn];
  const [label] = labels;
  return labels.length === 1 && typeof label === "string" && HOSTED_LABEL.test(label);
}

/** Whether `holder` (a job, or its `with:`) gives a `runs-on` that is not a hosted label. */
function forbiddenRunner(holder: unknown): boolean {
  return isRecord(holder) && "runs-on" in holder && !isHosted(holder["runs-on"]);
}

export function checkWorkflow(name: string, text: string): string[] {
  const wf: unknown = Bun.YAML.parse(text);
  const failures: string[] = [];
  if (!isRecord(wf)) return failures;
  // YAML 1.1 parsers read a bare `on:` key as boolean true; accept either spelling.
  const bad = triggers(wf["on"] ?? wf["true"]).filter((t) => !ALLOWED_TRIGGERS.has(t));
  if (bad.length > 0) failures.push(`${name}: triggers on ${bad.join(", ")}`);
  const jobs = isRecord(wf["jobs"]) ? wf["jobs"] : {};
  for (const [id, job] of Object.entries(jobs)) {
    if (!isRecord(job)) continue;
    if (forbiddenRunner(job) || forbiddenRunner(job["with"])) {
      failures.push(`${name}: job ${id} does not run on one of GitHub's hosted runner labels`);
    }
  }
  return failures;
}

if (import.meta.main) {
  const files = Bun.argv.slice(2);
  const texts = await Promise.all(files.map((f) => Bun.file(f).text()));
  const failures = files.flatMap((f, i) => checkWorkflow(basename(f), texts[i] ?? ""));
  for (const line of failures) console.log(`FAIL ${line}`);
  console.log(`${files.length} workflow(s) read, ${failures.length} failure(s)`);
  process.exit(failures.length > 0 ? 1 : 0);
}
