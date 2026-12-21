import { expect, test } from "@playwright/test";
import { collectConsoleErrors } from "./console";

/*
 * The seasonal switch browser gate (#6, #25). Covers both locales, both
 * projects (chromium, webkit-iPhone). The four Brussels boundary instants,
 * a New York visitor, the opt-out flow (click → regular → reload persists →
 * fresh context resets), no-JS, and a clean console throughout (no hydration
 * errors — suppressHydrationWarning on the five nodes must hold).
 *
 * The clock is faked via page.clock (Playwright's clock API) so the Intl
 * call inside the inline script sees the boundary instant. Brussels is
 * UTC+2 in summer; the UTC timestamps below are the exact instants.
 *
 *   Jun 30 23:59 Brussels = 2027-06-30T21:59:00Z → regular
 *   Jul 1  00:00 Brussels = 2027-06-30T22:00:00Z → summer
 *   Aug 31 23:59 Brussels = 2027-08-31T21:59:00Z → summer
 *   Sep 1  00:00 Brussels = 2027-08-31T22:00:00Z → regular
 */

const LOCALES = [
  {
    path: "/",
    regular: {
      "cta.header": "Contactez-nous",
      "hero.subhead": "Envie de découvrir la Samba de Gafieira ?",
      "cta.hero": "Contactez-nous",
      "lieux.note": "Les cours se donnent toute l'année.",
      "contact.intro": "Une question sur les cours ?",
    },
    summer: {
      "cta.header": "Initiation découverte gratuite",
      "hero.subhead": "Cet été, découvrez la Samba de Gafieira",
      "cta.hero": "Venez essayer gratuitement",
      "lieux.note": "L'initiation découverte gratuite a lieu cet été.",
      "contact.intro": "Une question sur l'initiation découverte ?",
    },
    january2027: {
      "cta.header": "Initiation découverte gratuite",
      "hero.subhead": "Les 4 et 7 janvier, découvrez la Samba de Gafieira",
      "cta.hero": "Venez essayer gratuitement",
      "lieux.note": "Initiation découverte gratuite les 4 et 7 janvier",
      "contact.intro": "Une question sur l'initiation découverte ?",
    },
    optoutText: "Vous préférez simplement des informations sur les cours ?",
    optoutLink: "Informations sur les cours",
    heroTitle: "Samba de Gafieira à Bruxelles",
  },
  {
    path: "/en/",
    regular: {
      "cta.header": "Contact us",
      "hero.subhead": "Want to discover Samba de Gafieira?",
      "cta.hero": "Contact us",
      "lieux.note": "Classes run all year round.",
      "contact.intro": "Questions about the classes?",
    },
    summer: {
      "cta.header": "Free discovery initiation",
      "hero.subhead": "This summer, discover Samba de Gafieira",
      "cta.hero": "Come try it for free",
      "lieux.note": "The free discovery initiation takes place this summer.",
      "contact.intro": "Questions about the discovery initiation?",
    },
    january2027: {
      "cta.header": "Free discovery initiation",
      "hero.subhead": "On 4 and 7 January, discover Samba de Gafieira",
      "cta.hero": "Come try it for free",
      "lieux.note": "Free discovery initiation on 4 and 7 January",
      "contact.intro": "Questions about the discovery initiation?",
    },
    optoutText: "Just want info about the classes?",
    optoutLink: "Class information",
    heroTitle: "Samba de Gafieira in Brussels",
  },
] as const;

/** Assert all five seasonal slots show the expected variant. */
async function expectSeason(
  page: import("@playwright/test").Page,
  locale: (typeof LOCALES)[number],
  variant: "regular" | "summer" | "january2027",
) {
  const expected = locale[variant];
  // cta.header appears twice (header + mobile menu); both must match.
  const headerCtas = page.locator('[data-seasonal="cta.header"]');
  await expect(headerCtas).toHaveCount(2);
  for (let i = 0; i < 2; i++) {
    await expect(headerCtas.nth(i)).toContainText(expected["cta.header"]);
  }
  await expect(page.locator('[data-seasonal="hero.subhead"]')).toContainText(
    expected["hero.subhead"],
  );
  await expect(page.locator('[data-seasonal="cta.hero"]')).toContainText(
    expected["cta.hero"],
  );
  await expect(page.locator('[data-seasonal="lieux.note"]')).toContainText(
    expected["lieux.note"],
  );
  await expect(page.locator('[data-seasonal="contact.intro"]')).toContainText(
    expected["contact.intro"],
  );
}

/** Assert where the three seasonal buttons (header ×2, hero) point. */
async function expectCtaHref(
  page: import("@playwright/test").Page,
  href: "#contact" | "#dates",
) {
  const ctas = page.locator(
    'a[data-seasonal="cta.header"], a[data-seasonal="cta.hero"]',
  );
  await expect(ctas).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await expect(ctas.nth(i)).toHaveAttribute("href", href);
  }
}

for (const locale of LOCALES) {
  test.describe(`seasonal ${locale.path}`, () => {
    test("outside the window: regular copy, data-season=regular, opt-out hidden", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);
      // A winter instant: 2027-01-15 12:00 Brussels = 2027-01-15T11:00:00Z.
      await page.clock.setFixedTime(new Date("2027-01-15T11:00:00Z"));
      await page.goto(locale.path);

      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "regular",
      );
      await expectSeason(page, locale, "regular");
      await expect(page.locator("[data-optout]")).toBeHidden();
      expect(errors).toEqual([]);
    });

    test("Jun 30 23:59 Brussels → regular", async ({ page }) => {
      await page.clock.setFixedTime(new Date("2027-06-30T21:59:00Z"));
      await page.goto(locale.path);
      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "regular",
      );
      await expectSeason(page, locale, "regular");
      await expect(page.locator("[data-optout]")).toBeHidden();
    });

    test("Jul 1 00:00 Brussels → summer: all five keys swapped, opt-out visible", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);
      await page.clock.setFixedTime(new Date("2027-06-30T22:00:00Z"));
      await page.goto(locale.path);

      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "summer",
      );
      await expectSeason(page, locale, "summer");

      const optout = page.locator("[data-optout]");
      await expect(optout).toBeVisible();
      await expect(optout).toContainText(locale.optoutText);
      await expect(optout.locator("button")).toContainText(locale.optoutLink);
      expect(errors).toEqual([]);
    });

    test("Aug 31 23:59 Brussels → summer", async ({ page }) => {
      await page.clock.setFixedTime(new Date("2027-08-31T21:59:00Z"));
      await page.goto(locale.path);
      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "summer",
      );
      await expectSeason(page, locale, "summer");
      await expect(page.locator("[data-optout]")).toBeVisible();
    });

    test("Sep 1 00:00 Brussels → regular", async ({ page }) => {
      await page.clock.setFixedTime(new Date("2027-08-31T22:00:00Z"));
      await page.goto(locale.path);
      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "regular",
      );
      await expectSeason(page, locale, "regular");
      await expect(page.locator("[data-optout]")).toBeHidden();
    });

    test("New York visitor at Jul 1 00:30 Brussels → summer", async ({
      browser,
    }, testInfo) => {
      test.skip(
        testInfo.project.name !== "chromium",
        "timezone emulation is asserted on chromium only",
      );
      // A fresh context with the New York timezone. The instant is
      // 2027-06-30T22:30:00Z = Jul 1 00:30 Brussels = Jun 30 18:30 New York.
      const context = await browser.newContext({
        timezoneId: "America/New_York",
      });
      const nyPage = await context.newPage();
      await nyPage.clock.setFixedTime(new Date("2027-06-30T22:30:00Z"));
      await nyPage.goto(locale.path);

      await expect(nyPage.locator("html")).toHaveAttribute(
        "data-season",
        "summer",
      );
      await expectSeason(nyPage, locale, "summer");
      await context.close();
    });

    test("opt-out: click → regular, control hidden, focus on h1; reload persists; fresh context resets", async ({
      page,
      browser,
    }) => {
      const errors = collectConsoleErrors(page);
      await page.clock.setFixedTime(new Date("2027-07-15T10:00:00Z"));
      await page.goto(locale.path);

      // Summer is active.
      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "summer",
      );
      await expect(page.locator("[data-optout]")).toBeVisible();

      // Click the opt-out button.
      await page.locator("[data-optout] button").click();

      // All five keys restored to regular, control hidden, focus on h1.
      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "regular",
      );
      await expectSeason(page, locale, "regular");
      await expect(page.locator("[data-optout]")).toBeHidden();
      await expect(page.locator("#accueil h1")).toBeFocused();

      // sessionStorage was written.
      const stored = await page.evaluate(() =>
        sessionStorage.getItem("gb.season"),
      );
      expect(stored).toBe("regular");

      // Reload in the same tab: still regular (sessionStorage persists).
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "regular",
      );
      await expectSeason(page, locale, "regular");
      await expect(page.locator("[data-optout]")).toBeHidden();

      // A fresh context (new tab): summer again — the opt-out is per-tab.
      const freshContext = await browser.newContext();
      const freshPage = await freshContext.newPage();
      await freshPage.clock.setFixedTime(new Date("2027-07-15T10:00:00Z"));
      await freshPage.goto(locale.path);
      await expect(freshPage.locator("html")).toHaveAttribute(
        "data-season",
        "summer",
      );
      await freshContext.close();

      expect(errors).toEqual([]);
    });

    test("Dec 20 23:59 Brussels → regular", async ({ page }) => {
      // Brussels is UTC+1 in winter.
      await page.clock.setFixedTime(new Date("2026-12-20T22:59:00Z"));
      await page.goto(locale.path);
      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "regular",
      );
      await expectSeason(page, locale, "regular");
      await expectCtaHref(page, "#contact");
    });

    test("Dec 21 00:00 Brussels → January campaign: copy swapped, buttons lead to the dates", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);
      await page.clock.setFixedTime(new Date("2026-12-20T23:00:00Z"));
      await page.goto(locale.path);

      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "january2027",
      );
      await expectSeason(page, locale, "january2027");
      await expectCtaHref(page, "#dates");
      await expect(page.locator("[data-optout]")).toBeVisible();
      expect(errors).toEqual([]);
    });

    test("Jan 7 23:59 Brussels → January campaign", async ({ page }) => {
      await page.clock.setFixedTime(new Date("2027-01-07T22:59:00Z"));
      await page.goto(locale.path);
      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "january2027",
      );
      await expectSeason(page, locale, "january2027");
    });

    test("Jan 8 00:00 Brussels → regular, buttons back on contact", async ({
      page,
    }) => {
      await page.clock.setFixedTime(new Date("2027-01-07T23:00:00Z"));
      await page.goto(locale.path);
      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "regular",
      );
      await expectSeason(page, locale, "regular");
      await expectCtaHref(page, "#contact");
      await expect(page.locator("[data-optout]")).toBeHidden();
    });

    test("January opt-out restores the regular copy and the contact buttons", async ({
      page,
    }) => {
      await page.clock.setFixedTime(new Date("2027-01-04T10:00:00Z"));
      await page.goto(locale.path);
      await expectCtaHref(page, "#dates");

      await page.locator("[data-optout] button").click();

      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "regular",
      );
      await expectSeason(page, locale, "regular");
      await expectCtaHref(page, "#contact");
      await expect(page.locator("[data-optout]")).toBeHidden();
    });

    test("no-JS: regular copy, no opt-out control, no data-season", async ({
      browser,
    }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const nojsPage = await context.newPage();
      await nojsPage.goto(locale.path);

      // Regular copy is what the server rendered.
      await expectSeason(nojsPage, locale, "regular");
      // The opt-out control is display:none (CSS base rule) and never shown.
      await expect(nojsPage.locator("[data-optout]")).toBeHidden();
      // data-season is never set without JS.
      const dataSeason = await nojsPage
        .locator("html")
        .getAttribute("data-season");
      expect(dataSeason).toBeNull();
      await context.close();
    });

    test("the inline script is synchronous, after the seasonal nodes, before </body>", async ({
      page,
    }) => {
      await page.goto(locale.path);
      const result = await page.evaluate(() => {
        const scripts = Array.from(document.querySelectorAll("script"));
        const seasonalScript = scripts.find((s) =>
          s.hasAttribute("data-season-script"),
        );
        if (!seasonalScript) return { found: false };

        // The script must be a synchronous inline script: no src, no async,
        // no defer — it runs during parsing, before paint.
        const isSynchronous =
          !seasonalScript.hasAttribute("src") &&
          !seasonalScript.hasAttribute("async") &&
          !seasonalScript.hasAttribute("defer");

        // Every [data-seasonal] node must appear before the script in the
        // document, so the script sees them all when it runs.
        const seasonalNodes = Array.from(
          document.querySelectorAll("[data-seasonal]"),
        );
        const scriptPos = Array.from(
          document.body.querySelectorAll("*"),
        ).indexOf(seasonalScript);
        const allNodesBefore = seasonalNodes.every((node) => {
          const nodePos = Array.from(
            document.body.querySelectorAll("*"),
          ).indexOf(node);
          return nodePos < scriptPos;
        });

        return {
          found: true,
          isSynchronous,
          nodeCount: seasonalNodes.length,
          allNodesBefore,
        };
      });

      expect(result.found).toBe(true);
      expect(result.isSynchronous).toBe(true);
      expect(result.nodeCount).toBe(6); // 5 keys, cta.header ×2
      expect(result.allNodesBefore).toBe(true);
    });
  });
}
