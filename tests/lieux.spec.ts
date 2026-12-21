import { expect, test } from "@playwright/test";
import { VENUES } from "../content/venues";
import { collectConsoleErrors } from "./console";

/*
 * The lieux smoke (#22), growing the shell smoke per #14. Both locales,
 * both projects (chromium 1280×800, webkit iPhone 13). Any console.error,
 * page error or hydration warning fails the test that saw it. Parity bar
 * (#14): content and behaviour parity — structure, links and reveal
 * behaviour asserted here; the visual pass at 375/768/1280 is the manual
 * parity checklist of the verification slice (#26). No visual snapshots
 * (#11).
 */

const LOCALES = [
  {
    path: "/",
    title: "Les lieux de cours",
    mapsLabel: "Ouvrir dans Google Maps",
    sisterDays: "Tous les vendredis",
    sisterAddress: "Rue Chair et Pain 3, 1000 Bruxelles",
    maalbeekDays: "Les lundis et jeudis, deux fois par mois",
    maalbeekAddress: "Rue Général Leman 118, 1040 Etterbeek",
    notePrefix: "Les cours se donnent",
  },
  {
    path: "/en/",
    title: "Where we dance",
    mapsLabel: "Open in Google Maps",
    sisterDays: "Every Friday",
    sisterAddress: "Rue Chair et Pain 3, 1000 Brussels",
    maalbeekDays: "Mondays and Thursdays, twice a month",
    maalbeekAddress: "Rue Général Leman 118, 1040 Etterbeek",
    notePrefix: "Classes run all year round",
  },
] as const;

for (const locale of LOCALES) {
  test.describe(`lieux ${locale.path}`, () => {
    test("renders both venue cards, the Maps links and the note with a clean console", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);

      // Pinned to a day outside every discovery campaign (2027-01-15 12:00
      // Brussels), so the regular copy holds whatever today's date is.
      await page.clock.setFixedTime(new Date("2027-01-15T11:00:00Z"));
      await page.goto(locale.path);

      const lieux = page.locator("#lieux");
      await lieux.scrollIntoViewIfNeeded();
      await expect(lieux).toBeVisible();
      await expect(lieux.locator("h2")).toHaveText(locale.title);

      // Prototype reading order: The Sister first, GC de Maalbeek second.
      const cards = lieux.locator("article");
      await expect(cards).toHaveCount(2);
      await expect(cards.nth(0).locator("h3")).toHaveText(VENUES.sister.name);
      await expect(cards.nth(1).locator("h3")).toHaveText(VENUES.maalbeek.name);
      await expect(cards.nth(0)).toContainText(locale.sisterDays);
      await expect(cards.nth(0)).toContainText(locale.sisterAddress);
      await expect(cards.nth(1)).toContainText(locale.maalbeekDays);
      await expect(cards.nth(1)).toContainText(locale.maalbeekAddress);

      // The explicit mapsUrl from the content model, one URL per venue.
      const mapsLinks = lieux.locator("a[target=_blank]");
      await expect(mapsLinks).toHaveCount(2);
      await expect(mapsLinks.nth(0)).toHaveAttribute(
        "href",
        VENUES.sister.mapsUrl,
      );
      await expect(mapsLinks.nth(0)).toHaveAttribute("rel", "noopener");
      await expect(mapsLinks.nth(0)).toHaveText(locale.mapsLabel);
      await expect(mapsLinks.nth(1)).toHaveAttribute(
        "href",
        VENUES.maalbeek.mapsUrl,
      );
      await expect(mapsLinks.nth(1)).toHaveAttribute("rel", "noopener");
      await expect(mapsLinks.nth(1)).toHaveText(locale.mapsLabel);

      // The note slot carries the regular-season copy; the pre-paint summer
      // swap is the seasonal slice's (#25).
      const note = lieux.locator("[data-seasonal='lieux.note']");
      await expect(note).toContainText(locale.notePrefix);

      expect(errors).toEqual([]);
    });

    test("keeps the card padding in the exported CSS (computed style)", async ({
      page,
    }) => {
      await page.goto(locale.path);

      // Regression: the card's bottom-padding utility sat directly against
      // an interpolation in the class template literal, and the Tailwind
      // scanner silently dropped that candidate from the production CSS —
      // the class stayed in the HTML but the rule never reached the
      // exported stylesheet, so the deployed cards rendered with no bottom
      // padding. Assert the computed style, not the class attribute.
      //
      // Two constraints on this test:
      // - Keep the utility's literal token out of this file (this comment
      //   included): the scanner reads test files too, and a literal token
      //   here would emit the very rule the bug drops, masking it.
      // - Compare numerically: 1.7rem at the 16px root is 27.2px, but
      //   WebKit reports 27.200001px, so an exact string match flakes.
      // The top padding (1.5rem) is 24px.
      const cards = page.locator("#lieux article");
      await cards.nth(0).scrollIntoViewIfNeeded();
      const top = await cards
        .nth(0)
        .evaluate((el) => parseFloat(getComputedStyle(el).paddingTop));
      const bottoms = await cards.evaluateAll((els) =>
        els.map((el) => parseFloat(getComputedStyle(el).paddingBottom)),
      );
      expect(top).toBeCloseTo(24, 1);
      expect(bottoms).toHaveLength(2);
      for (const bottom of bottoms) {
        expect(bottom).toBeCloseTo(27.2, 1);
      }
    });

    test("reveals on scroll and honours reduced motion", async ({ page }) => {
      await page.goto(locale.path);
      for (const element of await page.locator("#lieux [data-reveal]").all()) {
        await element.scrollIntoViewIfNeeded();
      }
      await expect(
        page.locator("#lieux [data-reveal]:not(.is-revealed)"),
      ).toHaveCount(0);

      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(locale.path);
      await expect(
        page.locator("#lieux [data-reveal]:not(.is-revealed)"),
      ).toHaveCount(0);
      await expect(page.locator("#lieux h2")).toHaveCSS("opacity", "1");
    });
  });
}
