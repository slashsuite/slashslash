import { expect, test } from "bun:test";
import { smallFontHits } from "./font-size";

const hits = (text: string) => smallFontHits("f", text);

test("CSS font-size under 14px fails", () => {
  expect(hits("  font-size: 0.75rem;")).toHaveLength(1);
  expect(hits("font-size:13px")).toHaveLength(1);
  expect(hits("  font-size: 0.55em;")).toHaveLength(1);
});

test("CSS font-size of 14px or more passes", () => {
  expect(hits("  font-size: 0.875rem;\n  font-size: 1rem;\n  font-size: 14px;")).toEqual([]);
  expect(hits("  font-size: clamp(1rem, 2vw, 2rem);")).toEqual([]);
});

test("a Tailwind size under 14px fails", () => {
  expect(hits('<p class="text-[13px]">')).toHaveLength(1);
  expect(hits('<p className="mt-2 text-[0.8rem]">')).toHaveLength(1);
  expect(hits('<p class="text-xs">')).toHaveLength(1);
  expect(hits('<p class="md:text-2xs">')).toHaveLength(1);
});

test("a Tailwind size of 14px or more passes", () => {
  expect(hits('<p class="text-sm text-[15px] text-[1rem] text-xs-wide">')).toEqual([]);
});

test("an inline style under 14px fails", () => {
  expect(hits('<p style={{ fontSize: "12px" }}>')).toHaveLength(1);
  expect(hits("<p style={{ fontSize: '0.7rem' }}>")).toHaveLength(1);
  expect(hits("<p style={{ fontSize: 12 }}>")).toHaveLength(1);
});

test("a clamp or calc lower bound, the font shorthand and other units fail", () => {
  expect(hits("font-size: clamp(0.6rem, 2vw, 1rem);")).toHaveLength(1);
  expect(hits("font-size: calc(0.75rem);")).toHaveLength(1);
  expect(hits("font: 700 12px/1 sans-serif;")).toHaveLength(1);
  expect(hits("font-size: 9pt;")).toHaveLength(1);
  expect(hits("font-size: 0.75REM;")).toHaveLength(1);
  expect(hits('<p class="text-[length:12px]">')).toHaveLength(1);
});

test("an em under 1 fails, since a 14px parent would take it under 14px", () => {
  expect(hits("font-size: 0.875em;")).toHaveLength(1);
  expect(hits("font-size: 1em;\nfont-size: 1.25em;")).toEqual([]);
});

test("a small size token fails", () => {
  expect(hits("  --text-small: 0.75rem;")).toHaveLength(1);
  expect(hits("  --font-caption: 12px;")).toHaveLength(1);
  expect(hits("  --text-sm: 0.875rem;\n  --gap: 0.5rem;")).toEqual([]);
});

test("an inline style ending in ) or ; is still read", () => {
  expect(hits("style(fontSize: 12)")).toHaveLength(1);
  expect(hits("const s = { fontSize: 12 };")).toHaveLength(1);
});

test("a hit names the class it found", () => {
  expect(hits('<p class="md:text-2xs">')[0]).toContain("(text-2xs)");
});

test("an SVG fontSize prop is out of scope", () => {
  expect(hits("<text x={4} fontSize={10}>")).toEqual([]);
});

test("a hit names the file and line", () => {
  expect(smallFontHits("a.css", "p {}\np { font-size: 0.75rem; }")[0]).toStartWith("a.css:2: ");
});
