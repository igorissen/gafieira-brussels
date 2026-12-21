import { expect, test } from "@playwright/test";
import { collectConsoleErrors } from "./console";

/*
 * The shell smoke (#18), growing with each slice (#14). Both locales, both
 * projects (chromium 1280×800, webkit iPhone 13). Any console.error, page
 * error or React hydration warning fails the test that saw it. No visual
 * snapshots (#11).
 */

const LOCALES = [
  {
    path: "/",
    lang: "fr-BE",
    otherPath: "/en/",
    toggleAriaLabel: "EN — English version",
    canonical: "https://gafieira.brussels/",
  },
  {
    path: "/en/",
    lang: "en",
    otherPath: "/",
    toggleAriaLabel: "FR — Version française",
    canonical: "https://gafieira.brussels/en/",
  },
] as const;

const NAV_IDS = ["danse", "professeur", "lieux", "dates", "contact"] as const;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

for (const locale of LOCALES) {
  test.describe(`shell ${locale.path}`, () => {
    test("renders the header, nav and footer with a clean console", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);

      // Pinned to a day outside every discovery campaign (2027-01-15 12:00
      // Brussels), so the regular copy holds whatever today's date is.
      await page.clock.setFixedTime(new Date("2027-01-15T11:00:00Z"));
      const response = await page.goto(locale.path);
      expect(response?.status()).toBe(200);

      await expect(page.locator("html")).toHaveAttribute("lang", locale.lang);
      await expect(page.locator("header")).toBeVisible();
      await expect(page.locator("footer")).toBeVisible();
      await expect(
        page.locator("footer >> text=/© \\d{4} Gafieira Brussels/"),
      ).toBeVisible();

      // Section ids stay French in both locales (#5); each nav link exists
      // twice: the desktop nav and the mobile menu. (The CTA also points at
      // #contact, so the nav links are scoped by their containers.)
      for (const id of NAV_IDS) {
        await expect(page.locator(`header nav a[href="#${id}"]`)).toHaveCount(
          1,
        );
        await expect(
          page.locator(`#mobile-menu a[href="#${id}"]:not([data-seasonal])`),
        ).toHaveCount(1);
      }

      // The header CTA carries the seasonal marker for the seasonal slice.
      await expect(
        page.locator('header a[href="#contact"][data-seasonal="cta.header"]'),
      ).toHaveCount(2);

      // The skip link is present; its keyboard behaviour is asserted in the
      // desktop-only test below (WebKit on iPhone has no Tab focus model).
      await expect(page.locator('a[href="#main"]')).toHaveCount(1);

      expect(errors).toEqual([]);
    });

    test("the skip link is the first tab stop and appears on focus", async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "keyboard focus navigation is a desktop interaction");
      await page.goto(locale.path);
      await page.keyboard.press("Tab");
      const skip = page.locator('a[href="#main"]');
      await expect(skip).toBeFocused();
      const box = await skip.boundingBox();
      expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
    });

    test("the head is complete", async ({ page }) => {
      await page.goto(locale.path);

      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        locale.canonical,
      );

      const hreflang = await page
        .locator('link[rel="alternate"]')
        .evaluateAll((links) =>
          links.map((link) => [
            link.getAttribute("hreflang"),
            link.getAttribute("href"),
          ]),
        );
      expect(hreflang).toEqual([
        ["fr-BE", "https://gafieira.brussels/"],
        ["en", "https://gafieira.brussels/en/"],
        ["x-default", "https://gafieira.brussels/"],
      ]);

      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        "https://gafieira.brussels/media/og/og-default.jpg",
      );

      const jsonLd = await page
        .locator('script[type="application/ld+json"]')
        .textContent();
      const graph = JSON.parse(jsonLd ?? "{}")["@graph"] as Array<{
        "@type": string;
      }>;
      const types = graph.map((node) => node["@type"]);
      expect(types).toContain("EducationalOrganization");
      expect(types).toContain("Course");
      expect(types.filter((type) => type === "Place")).toHaveLength(2);
    });

    test("the locale toggle keeps the hash", async ({ page }) => {
      await page.goto(`${locale.path}#danse`);
      await page
        .getByRole("link", { name: locale.toggleAriaLabel })
        .first()
        .click();
      await expect(page).toHaveURL(
        new RegExp(`${escapeRegExp(locale.otherPath)}#danse$`),
      );
    });

    test("reveal honours reduced motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(locale.path);
      await expect(page.locator("[data-reveal]:not(.is-revealed)")).toHaveCount(
        0,
      );
    });

    test("reveal marks in-view elements as revealed", async ({ page }) => {
      await page.goto(locale.path);
      await expect(page.locator("[data-reveal]").first()).toHaveClass(
        /is-revealed/,
      );
    });

    test("the mobile menu opens and closes", async ({ page, isMobile }) => {
      test.skip(
        !isMobile,
        "the mobile menu exists only below the lg breakpoint",
      );
      await page.goto(locale.path);

      const burger = page.getByRole("button", { name: "Menu" });
      await expect(burger).toHaveAttribute("aria-expanded", "false");
      await burger.click();
      await expect(burger).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator("#mobile-menu")).toBeVisible();

      await page.locator('#mobile-menu a[href="#danse"]').click();
      await expect(burger).toHaveAttribute("aria-expanded", "false");
    });
  });
}
