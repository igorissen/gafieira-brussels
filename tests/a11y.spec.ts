import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/*
 * The axe gate (#11, wired in the verification slice #26): both routes scanned
 * inside e2e, blocking on serious and critical violations. Minor and moderate
 * findings are reported in the failure message but do not block.
 *
 * The page is step-scrolled first so every Reveal node fires, then left to
 * settle: unrevealed sections sit at opacity 0 (axe would skip them as
 * hidden), and a mid-fade element reads as a washed-out blend in WebKit,
 * which composites the transitioning colour instead of the final one. Reveal
 * is one-way, so once settled every section stays visible for the scan.
 */

async function revealAll(page: import("@playwright/test").Page): Promise<void> {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  // The reveal transition is 0.55s plus a per-node delay (<= ~200ms).
  await page.waitForTimeout(1000);
}

for (const path of ["/", "/en/"] as const) {
  test(`axe ${path}: no serious or critical violations`, async ({ page }) => {
    await page.goto(path);
    await revealAll(page);

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (violation) =>
        violation.impact === "serious" || violation.impact === "critical",
    );
    expect(
      blocking.map(
        (violation) =>
          `${violation.id} (${violation.impact}, ${violation.nodes.length} node(s)): ${violation.help}`,
      ),
    ).toEqual([]);
  });
}
