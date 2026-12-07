import { TextLink } from "@slashsuite/ui-react";
import { Fragment, type ReactNode } from "react";
import { withKeys } from "#/shell/keys";

const NO_EXTERNAL: readonly string[] = [];

/**
 * A claim's words as the page shows them, for prose that carries code or links: `code` becomes a code span
 * and [words](href) a link, and a CLI flag (`--upload`) is kept on one line in all three. Everything else is plain text, so the claim's text
 * is the page's text once the marks are taken out. A link opens as external only when its address is in
 * `external`, as the prose marked it before it became a claim.
 */
export function Rich({ text, external = NO_EXTERNAL }: { text: string; external?: readonly string[] }): ReactNode {
  const parts = text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/);
  return withKeys(parts, (part) => part).map(([key, part]) => {
    const code = part.match(/^`([^`]+)`$/);
    if (code) return <code key={key}>{flagsKept(code[1] ?? "")}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link?.[1] && link[2])
      return (
        <TextLink key={key} href={link[2]} {...(external.includes(link[2]) ? { external: true } : {})}>
          {flagsKept(link[1])}
        </TextLink>
      );
    return <Fragment key={key}>{flagsKept(part)}</Fragment>;
  });
}

/** A CLI flag: `--` then a word, which may hold hyphens of its own. */
const FLAG = /(?<![\w-])(--[A-Za-z][\w-]*)/;

/**
 * Text with each CLI flag kept on one line, so the browser does not break it at one of its hyphens. Only a
 * flag longer than its whole box wraps, so it never pushes a phone's page sideways.
 */
export function flagsKept(text: string): ReactNode {
  const parts = text.split(FLAG);
  if (parts.length === 1) return text;
  return withKeys(parts, (part) => part).map(([key, part]) =>
    FLAG.test(part) ? (
      <span key={key} className="inline-block max-w-full">
        {part}
      </span>
    ) : (
      <Fragment key={key}>{part}</Fragment>
    ),
  );
}
