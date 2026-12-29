import { expect, test } from "bun:test";
import { normalizeExitCode } from "../exit-code.ts";

test("maps a missing exit code to failure", () => {
  expect(normalizeExitCode(null)).toBe(1);
});

test("preserves a successful exit code", () => {
  expect(normalizeExitCode(0)).toBe(0);
});

test("preserves a nonzero exit code", () => {
  expect(normalizeExitCode(7)).toBe(7);
});
