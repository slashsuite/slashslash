import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { open } from "./ready.ts";

/*
 * The accent on /pixelslash at 1440 wide reads at 4.5:1 or better (axe's color-contrast threshold for
 * normal text), in both themes: the hero's primary action, and the body links in the page's main
 * (header and footer links and the hero's two link actions are out of scope). Each scope must have
 * been checked, so an include that matches nothing cannot pass. The full axe sweep of every page is pages.spec.ts; this is the named,
 * scoped proof for the accent.
 */

/** axe's color-contrast over `selector`: the violations, and the HTML of every node that passed (axe cuts long attributes short). */
async function contrast(page: Page, selector: string): Promise<{ violations: string[]; passed: string[] }> {
  const result = await new AxeBuilder({ page }).withRules(["color-contrast"]).include(selector).analyze();
  return {
    violations: result.violations.flatMap((v) => v.nodes.map((n) => `${n.target.join(" ")}: ${n.failureSummary ?? ""}`)),
    passed: result.passes.flatMap((p) => p.nodes.map((n) => n.html)),
  };
}

test.use({ viewport: { width: 1440, height: 900 } });

for (const theme of ["light", "dark"] as const) {
  test(`the primary action and the body links on /pixelslash pass 4.5:1 in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await open(page, "/pixelslash");

    await test.step("the links in the page's main, outside the hero's actions", async () => {
      const { violations, passed } = await contrast(page, "main a:not([data-testid=hero-actions] *)");
      expect(violations).toEqual([]);
      // The closing band's Security link: axe checks no feature card's link itself, as the card's text sits in its children.
      expect(passed.some((html) => html.includes('href="/pixelslash/security"'))).toBe(true);
    });

    await test.step("the hero's primary action, its label on its fill", async () => {
      // The hero's glow is a gradient on a pseudo element behind it, which axe cannot read, so it reports
      // the hero's text as unknown, never as a pass. The primary's fill is opaque, so its label's contrast
      // is the same without the glow: the glow is taken away for this last step.
      await page.addStyleTag({ content: ".hero-ground::before { display: none; }" });
      const { violations, passed } = await contrast(page, "[data-testid=hero-actions] a:first-of-type");
      expect(violations).toEqual([]);
      expect(passed).toHaveLength(1);
    });
  });
}
