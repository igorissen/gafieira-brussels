import { expect, test } from "@playwright/test";
import { collectConsoleErrors } from "./console";

/*
 * The hero smoke (#19), growing the shell smoke (#18) per #14. Both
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
    title: "Samba de Gafieira à Bruxelles",
    sub: "la danse de couple brésilienne, élégante et joyeuse.",
    subhead: "Envie de découvrir la Samba de Gafieira ?",
    cta: "Contactez-nous",
    alt: "Plusieurs couples dansant la Samba de Gafieira à Bruxelles",
    optout: "Vous préférez simplement des informations sur les cours ?",
    summer: [
      "Cet été",
      "Venez essayer gratuitement",
      "Initiation découverte gratuite",
    ],
  },
  {
    path: "/en/",
    title: "Samba de Gafieira in Brussels",
    sub: "the elegant, joyful Brazilian partner dance.",
    subhead: "Want to discover Samba de Gafieira?",
    cta: "Contact us",
    alt: "Couples dancing Samba de Gafieira in Brussels",
    optout: "Just want info about the classes?",
    summer: [
      "This summer",
      "Come try it for free",
      "Free discovery initiation",
    ],
  },
] as const;

for (const locale of LOCALES) {
  test.describe(`hero ${locale.path}`, () => {
    test("renders the backdrop and display copy with a clean console", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);

      await page.goto(locale.path);

      const hero = page.locator("#accueil");
      await expect(hero).toBeVisible();
      await expect(hero.locator("h1")).toHaveText(locale.title);
      await expect(hero.locator("p").first()).toHaveText(locale.sub);

      const img = hero.locator("img");
      await expect(img).toBeVisible();
      await expect(img).toHaveAttribute("alt", locale.alt);
      await expect(img).toHaveAttribute("loading", "eager");
      await expect(img).toHaveAttribute("fetchpriority", "high");
      await expect(img).toHaveAttribute("sizes", "100vw");
      await expect
        .poll(() =>
          img.evaluate(
            (el) =>
              (el as HTMLImageElement).complete &&
              (el as HTMLImageElement).naturalWidth > 0,
          ),
        )
        .toBe(true);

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
      // downshift on resize is not observable.
      for (const [width, step] of [
        [1280, "1280"],
        [375, "960"],
      ] as const) {
        const page = await browser.newPage({
          viewport: { width, height: 800 },
        });
        await page.goto(locale.path);
        const img = page.locator("#accueil img");
        await expect
          .poll(() => img.evaluate((el) => (el as HTMLImageElement).currentSrc))
          .toContain(`hero/floor-${step}.`);
        await page.close();
      }
    });

    test("reveals the staggered copy on load", async ({ page }) => {
      await page.goto(locale.path);
      // The two opt-out nodes (campaign #6, theme #30) are display:none
      // outside their windows, so the observer may never see them
      // intersect; every other child reveals.
      await expect(
        page.locator(
          "#accueil [data-reveal]:not([data-optout]):not([data-theme-optout]):not(.is-revealed)",
        ),
      ).toHaveCount(0);
    });

    test("reveal honours reduced motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(locale.path);
      await expect(
        page.locator("#accueil [data-reveal]:not(.is-revealed)"),
      ).toHaveCount(0);
      await expect(page.locator("#accueil h1")).toHaveCSS("opacity", "1");
    });

    test("hides the opt-out and shows no summer copy", async ({ page }) => {
      // Pinned to a day outside every discovery campaign (2027-01-15 12:00
      // Brussels), so the regular copy holds whatever today's date is.
      await page.clock.setFixedTime(new Date("2027-01-15T11:00:00Z"));
      await page.goto(locale.path);

      const optout = page.locator("[data-optout]");
      await expect(optout).toHaveCount(1);
      await expect(optout).toBeHidden();
      await expect(optout).toContainText(locale.optout);
      await expect(optout.locator("button")).toHaveCount(1);

      const hero = page.locator("#accueil");
      await expect(
        hero.locator('[data-seasonal="hero.subhead"]'),
      ).toContainText(locale.subhead);
      await expect(hero.locator('[data-seasonal="cta.hero"]')).toHaveText(
        locale.cta,
      );

      // The server renders regular copy only (#6): no summer string anywhere.
      for (const summer of locale.summer) {
        await expect(page.locator("body")).not.toContainText(summer);
      }
    });
  });
}
