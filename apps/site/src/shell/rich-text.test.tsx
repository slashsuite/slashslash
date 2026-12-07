import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Rich } from "#/shell/rich-text";

test.each([
  ["a code span", "Set `scan --cap-usd 5` first.", /<code>scan <span class="inline-block max-w-full">--cap-usd<\/span> 5<\/code>/],
  ["a link", "Read [the --cap-usd flag](/docs) first.", /<a\b[^>]*>the <span class="inline-block max-w-full">--cap-usd<\/span> flag<\/a>/],
])("a flag inside %s is kept on one line", (_, text, kept) => {
  expect(renderToStaticMarkup(<Rich text={text} />)).toMatch(kept);
});
