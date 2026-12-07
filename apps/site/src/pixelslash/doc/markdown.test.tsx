import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { DocBody, parseDoc } from "#/pixelslash/doc/markdown";

const KEPT = '<span class="inline-block max-w-full">--cap-usd</span>';

const render = (markdown: string): string => renderToStaticMarkup(<DocBody doc={parseDoc(markdown, "docs/cli.md")} />);

test.each([
  ["prose", "Set --cap-usd first.", `<p>Set ${KEPT} first.</p>`],
  ["a code span", "Set `scan --cap-usd 5` first.", `>scan ${KEPT} 5</code>`],
  ["a link", "Read [the --cap-usd flag](https://example.com) first.", `>the ${KEPT} flag</a>`],
])("a flag inside %s is kept on one line", (_, markdown, kept) => {
  expect(render(markdown)).toContain(kept);
});

test("a code block's flags are left as they are", () => {
  const html = render("```\nscan --cap-usd 5\n```\n");
  expect(html).toContain("--cap-usd");
  expect(html).not.toContain(KEPT);
});
