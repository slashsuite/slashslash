import { describe, expect, test } from "vitest";
import { stampCommit, UNSTAMPED } from "./build-commit";

const SHA = "0123456789abcdef0123456789abcdef01234567";
const META = `<meta name="build-commit" content="${UNSTAMPED}">`;

describe("stampCommit", () => {
  test("writes the commit into the meta and leaves the rest of the page alone", () => {
    expect(stampCommit(`<head>${META}</head><p>${UNSTAMPED}</p>`, SHA)).toBe(`<head><meta name="build-commit" content="${SHA}"></head><p>${UNSTAMPED}</p>`);
  });

  test.each(["", "main", SHA.slice(1), `${SHA}-dirty`])("refuses %j, which is not a full sha", (commit) => {
    expect(() => stampCommit(META, commit)).toThrow(/not a 40-character hex sha/);
  });

  test("refuses a page without exactly one unstamped meta", () => {
    expect(() => stampCommit("<head></head>", SHA)).toThrow(/found 0/);
    expect(() => stampCommit(META + META, SHA)).toThrow(/found 2/);
    expect(() => stampCommit(stampCommit(META, SHA), SHA)).toThrow(/found 0/);
  });
});
