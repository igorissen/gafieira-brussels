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

/** The blocking axe findings: serious and critical violations only. */
async function blockingViolations(
  page: import("@playwright/test").Page,
): Promise<string[]> {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations
    .filter(
      (violation) =>
        violation.impact === "serious" || violation.impact === "critical",
    )
    .map(
      (violation) =>
        `${violation.id} (${violation.impact}, ${violation.nodes.length} node(s)): ${violation.help}`,
    );
}

for (const path of ["/", "/en/"] as const) {
  test(`axe ${path}: no serious or critical violations`, async ({ page }) => {
    await page.goto(path);
    await revealAll(page);

    expect(await blockingViolations(page)).toEqual([]);
  });

  // The seasonal themes repaint every token (ADR 0002), so the contrast
  // gate must hold on a theme day too — the palettes were chosen by
  // computation, and this scan is the browser's own verdict. Brussels is
  // UTC+1 in winter; the instants are noon on a theme day.
  for (const theme of [
    { name: "christmas", instant: "2027-12-15T11:00:00Z" },
    { name: "newyear", instant: "2027-12-31T11:00:00Z" },
  ]) {
    test(`axe ${path} on a ${theme.name} day: no serious or critical violations`, async ({
      page,
    }) => {
      await page.clock.setFixedTime(new Date(theme.instant));
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        theme.name,
      );
      await revealAll(page);

      expect(await blockingViolations(page)).toEqual([]);
    });
  }
}
