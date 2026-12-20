import { expect, test } from "@playwright/test";
import { collectConsoleErrors } from "./console";

/*
 * The professeur smoke (#21), growing the shell smoke per #14. Both
 * locales, both projects (chromium 1280×800, webkit iPhone 13). Any
 * console.error, page error or hydration warning fails the test that saw
 * it. Parity bar (#14): content and behaviour parity — structure, loading
 * and reveal behaviour asserted here; the visual pass at 375/768/1280 is
 * the manual parity checklist of the verification slice (#26). No visual
 * snapshots (#11).
 */

const LOCALES = [
  {
    path: "/",
    title: "Le professeur",
    name: "Ismaël",
    bioPrefix: "Salut",
    alt: "Ismaël en pleine démonstration de Samba de Gafieira",
  },
  {
    path: "/en/",
    title: "The teacher",
    name: "Ismaël",
    bioPrefix: "Hi",
    alt: "Ismaël performing Samba de Gafieira",
  },
] as const;

for (const locale of LOCALES) {
  test.describe(`professeur ${locale.path}`, () => {
    test("renders the section copy and portrait with a clean console", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);

      await page.goto(locale.path);

      const prof = page.locator("#professeur");
      await prof.scrollIntoViewIfNeeded();
      await expect(prof).toBeVisible();
      await expect(prof.locator("h2")).toHaveText(locale.title);

      const img = prof.locator("img");
      await expect(img).toHaveAttribute("alt", locale.alt);
      await expect(img).toHaveAttribute(
        "sizes",
        "(min-width:820px) 440px, 100vw",
      );
      // Below the fold: scroll it into view before asserting load.
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          img.evaluate(
            (el) =>
              (el as HTMLImageElement).complete &&
              (el as HTMLImageElement).naturalWidth > 0,
          ),
        )
        .toBe(true);

      // Name and bio are present.
      await expect(prof.locator("p").first()).toHaveText(locale.name);
      await expect(prof.locator("p").nth(1)).toContainText(locale.bioPrefix);

      expect(errors).toEqual([]);
    });

    test("serves the right image variant per breakpoint", async ({
      browser,
    }, testInfo) => {
      test.skip(
        testInfo.project.name !== "chromium",
        "variant steps are asserted at DPR 1 only",
      );
      // A fresh load per viewport: browsers may keep an already-loaded
      // higher-resolution candidate when the viewport shrinks, so a
      // downshift on resize is not observable. The portrait class bottoms
      // out on the 600 step — at 1280 the 440px slot proves `sizes` is
      // honoured (100vw would select 1600), at 375 it proves the mobile slot.
      for (const width of [1280, 375] as const) {
        const page = await browser.newPage({
          viewport: { width, height: 800 },
        });
        await page.goto(locale.path);
        const img = page.locator("#professeur img");
        await img.scrollIntoViewIfNeeded();
        await expect
          .poll(() => img.evaluate((el) => (el as HTMLImageElement).currentSrc))
          .toContain("portrait/teacher-600.");
        await page.close();
      }
    });

    test("reveals on scroll and honours reduced motion", async ({ page }) => {
      await page.goto(locale.path);
      for (const element of await page
        .locator("#professeur [data-reveal]")
        .all()) {
        await element.scrollIntoViewIfNeeded();
      }
      await expect(
        page.locator("#professeur [data-reveal]:not(.is-revealed)"),
      ).toHaveCount(0);

      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(locale.path);
      await expect(
        page.locator("#professeur [data-reveal]:not(.is-revealed)"),
      ).toHaveCount(0);
      await expect(page.locator("#professeur h2")).toHaveCSS("opacity", "1");
    });
  });
}
