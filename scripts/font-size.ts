/**
 * Text is never set under 14px (0.875rem) on the site: 16px is the baseline and 14px the one step
 * down. This finds a line that sets less: a CSS `font-size` or `font` (every size in the value, so a
 * `clamp` or `calc` lower bound counts), a size token (`--text-small: 0.75rem`), a Tailwind class
 * (`text-xs`, `text-2xs`, `text-[13px]`) or an inline style (`fontSize: "12px"`, `fontSize: 12`).
 * An `em` under 1 counts as small: inside a 14px parent it renders under 14px. An SVG
 * `fontSize={...}` prop is out of scope: its rendered size depends on the viewBox scale.
 */
const MIN_PX = 14;
const PX_PER: Record<string, number> = { px: 1, rem: 16, pt: 4 / 3 };

const SIZE = /(\d*\.?\d+)(px|rem|em|pt)\b/gi;
const DECLARATION = /(?:\bfont(?:-size)?|--[\w-]*(?:text|font|fs)[\w-]*)\s*:\s*([^;{}]+)/gi;
const ARBITRARY = /(?<![\w-])text-\[(?:length:)?([^\]]+)\]/g;
const INLINE = /\bfontSize\s*:\s*(["'`][^"'`]+["'`]|\d*\.?\d+)/g;
const SMALL_CLASS = /(?<![\w-])text-(?:2xs|xs)(?![\w-])/g;

function isSmall(value: string, unit: string): boolean {
  const n = Number(value);
  const u = unit.toLowerCase();
  return u === "em" ? n < 1 : n * (PX_PER[u] ?? 1) < MIN_PX;
}

function hasSmallSize(value: string): boolean {
  return [...value.matchAll(SIZE)].some(([, n, unit]) => n !== undefined && unit !== undefined && isSmall(n, unit));
}

/** Every size on one line that is under 14px, as written. */
function smallSizes(line: string): string[] {
  const small: string[] = [];
  for (const [match, value] of [...line.matchAll(DECLARATION), ...line.matchAll(ARBITRARY)])
    if (value && hasSmallSize(value)) small.push(match.trim());
  for (const [match, value] of line.matchAll(INLINE)) {
    if (!value) continue;
    const unitless = /^\d*\.?\d+$/.test(value);
    if (unitless ? Number(value) < MIN_PX : hasSmallSize(value)) small.push(match);
  }
  for (const [match] of line.matchAll(SMALL_CLASS)) small.push(match);
  return small;
}

/** One message per size in `text` that sets text under 14px. */
export function smallFontHits(path: string, text: string): string[] {
  return text
    .split("\n")
    .flatMap((line, i) =>
      smallSizes(line).map(
        (match) => `${path}:${i + 1}: text under 14px (${match}); use 0.875rem (14px) or more`,
      ),
    );
}
