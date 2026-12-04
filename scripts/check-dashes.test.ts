import { describe, expect, test } from "bun:test";
import { isExcepted, scanFiles, scanText } from "./check-dashes";

const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);
const files =
  (map: Record<string, string | Buffer>) =>
  (path: string): Buffer | null => {
    const value = map[path];
    return value === undefined ? null : Buffer.from(value);
  };

describe("check-dashes", () => {
  test("a planted em dash fails, naming the file and line", () => {
    const hits = scanFiles(["docs/a.md"], files({ "docs/a.md": `ok\nbad ${EM} here\n` }));
    expect(hits).toHaveLength(1);
    expect(hits[0]).toContain("docs/a.md:2:");
    expect(hits[0]).toContain("U+2014");
  });

  test("an en dash in a range fails too", () => {
    const hits = scanText("a.ts", `// 0${EN}1\n`);
    expect(hits).toHaveLength(1);
    expect(hits[0]).toContain("a.ts:1: en dash (U+2013)");
  });

  test("a hyphen, a minus sign and a clean file pass", () => {
    expect(scanText("a.md", "a - b, 3\u22122, x-y\n")).toEqual([]);
  });

  test("a lockfile and a binary asset are excepted, a source or doc is not", () => {
    for (const p of ["bun.lock", "apps/site/public/og/home.png", "apps/site/public/fonts/a.woff2"]) {
      expect(isExcepted(p)).toBe(true);
    }
    for (const p of ["README.md", "apps/site/src/content/site.ts", ".github/workflows/ci.yml"]) {
      expect(isExcepted(p)).toBe(false);
    }
  });

  test("a binary file and a file that is gone are skipped", () => {
    const binary = Buffer.concat([Buffer.from([0]), Buffer.from(EM)]);
    expect(scanFiles(["x.bin", "gone.md"], files({ "x.bin": binary }))).toEqual([]);
  });
});
