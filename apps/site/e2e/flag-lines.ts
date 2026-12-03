import type { Page } from "@playwright/test";

/**
 * How many line boxes each place the main area writes `flag` fills, in page order. A browser may break a
 * word at a hyphen, and a CLI flag broken there reads as two words, so each count should be 1.
 */
export async function flagLines(page: Page, flag: string): Promise<number[]> {
  return page.getByRole("main").evaluate((main, text) => {
    const counts: number[] = [];
    const walker = main.ownerDocument.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const at = node.textContent?.indexOf(text) ?? -1;
      if (at === -1) continue;
      const range = main.ownerDocument.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + text.length);
      counts.push(range.getClientRects().length);
    }
    return counts;
  }, flag);
}
