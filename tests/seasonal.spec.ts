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
      // No theme either (#30): no data-theme, no theme control, no effects.
      await expect(nojsPage.locator("[data-theme-optout]")).toBeHidden();
      expect(
        await nojsPage.locator("html").getAttribute("data-theme"),
      ).toBeNull();
      await expect(nojsPage.locator("[data-seasonal-effects]")).toHaveCount(0);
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

/*
 * The seasonal themes (ADR 0002, #30): the data-theme boundaries, the
 * effects overlay, co-existence with a campaign, the two independent
 * opt-outs, and reduced motion. Brussels is UTC+1 in winter; the UTC
 * timestamps below are the exact boundary instants.
 *
 *   Nov 30 23:59 Brussels 2027 = 2027-11-30T22:59:00Z → regular
 *   Dec 1  00:00 Brussels 2027 = 2027-11-30T23:00:00Z → christmas
 *   Dec 25 23:59 Brussels 2027 = 2027-12-25T22:59:00Z → christmas
 *   Dec 26 00:00 Brussels 2027 = 2027-12-25T23:00:00Z → regular (the gap)
 *   Dec 30 12:00 Brussels 2027 = 2027-12-30T11:00:00Z → regular (the gap)
 *   Dec 31 00:00 Brussels 2027 = 2027-12-30T23:00:00Z → newyear
 *   Jan 2  23:59 Brussels 2028 = 2028-01-02T22:59:00Z → newyear
 *   Jan 3  00:00 Brussels 2028 = 2028-01-02T23:00:00Z → regular
 */

/** Assert the theme on <html> and whether the effects overlay is mounted. */
async function expectTheme(
  page: import("@playwright/test").Page,
  theme: "regular" | "christmas" | "newyear",
) {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  if (theme === "regular") {
    await expect(page.locator("[data-seasonal-effects]")).toHaveCount(0);
    await expect(page.locator("[data-theme-optout]")).toBeHidden();
  } else {
    await expect(page.locator("[data-seasonal-effects]")).toHaveAttribute(
      "data-seasonal-effects",
      theme,
    );
    await expect(page.locator("[data-theme-optout]")).toBeVisible();
  }
}

for (const locale of LOCALES) {
  test.describe(`seasonal themes ${locale.path}`, () => {
    for (const { label, instant, theme } of [
      {
        label: "Nov 30 23:59",
        instant: "2027-11-30T22:59:00Z",
        theme: "regular",
      },
      {
        label: "Dec 1 00:00",
        instant: "2027-11-30T23:00:00Z",
        theme: "christmas",
      },
      {
        label: "Dec 25 23:59",
        instant: "2027-12-25T22:59:00Z",
        theme: "christmas",
      },
      {
        label: "Dec 26 00:00",
        instant: "2027-12-25T23:00:00Z",
        theme: "regular",
      },
      {
        label: "Dec 30 12:00",
        instant: "2027-12-30T11:00:00Z",
        theme: "regular",
      },
      {
        label: "Dec 31 00:00",
        instant: "2027-12-30T23:00:00Z",
        theme: "newyear",
      },
      {
        label: "Jan 2 23:59",
        instant: "2028-01-02T22:59:00Z",
        theme: "newyear",
      },
      {
        label: "Jan 3 00:00",
        instant: "2028-01-02T23:00:00Z",
        theme: "regular",
      },
    ] as const) {
      test(`${label} Brussels → ${theme}`, async ({ page }) => {
        const errors = collectConsoleErrors(page);
        await page.clock.setFixedTime(new Date(instant));
        await page.goto(locale.path);

        await expectTheme(page, theme);
        // None of these instants is in a campaign: the campaign opt-out
        // stays hidden whatever the theme (#30).
        await expect(page.locator("html")).toHaveAttribute(
          "data-season",
          "regular",
        );
        await expect(page.locator("[data-optout]")).toBeHidden();
        expect(errors).toEqual([]);
      });
    }

    test("theme opt-out: click → regular look, effects gone, focus on h1; reload persists; fresh context resets", async ({
      page,
      browser,
    }) => {
      const errors = collectConsoleErrors(page);
      // Dec 15 2027: christmas theme, no campaign.
      await page.clock.setFixedTime(new Date("2027-12-15T11:00:00Z"));
      await page.goto(locale.path);
      await expectTheme(page, "christmas");

      await page.locator("[data-theme-optout] button").click();

      await expectTheme(page, "regular");
      await expect(page.locator("#accueil h1")).toBeFocused();
      expect(
        await page.evaluate(() => sessionStorage.getItem("gb.theme")),
      ).toBe("regular");
      // The campaign's key is untouched.
      expect(
        await page.evaluate(() => sessionStorage.getItem("gb.season")),
      ).toBeNull();

      await page.reload();
      await expectTheme(page, "regular");

      const freshContext = await browser.newContext();
      const freshPage = await freshContext.newPage();
      await freshPage.clock.setFixedTime(new Date("2027-12-15T11:00:00Z"));
      await freshPage.goto(locale.path);
      await expectTheme(freshPage, "christmas");
      await freshContext.close();

      expect(errors).toEqual([]);
    });

    test("Dec 22 2026: the January campaign and the christmas theme co-exist, each with its own control", async ({
      page,
    }) => {
      await page.clock.setFixedTime(new Date("2026-12-22T11:00:00Z"));
      await page.goto(locale.path);

      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "january2027",
      );
      await expectSeason(page, locale, "january2027");
      await expect(page.locator("[data-optout]")).toBeVisible();
      await expectTheme(page, "christmas");
    });

    test("Dec 22 2026: hiding the decorations keeps the campaign copy", async ({
      page,
    }) => {
      await page.clock.setFixedTime(new Date("2026-12-22T11:00:00Z"));
      await page.goto(locale.path);
      await expectTheme(page, "christmas");

      await page.locator("[data-theme-optout] button").click();

      await expectTheme(page, "regular");
      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "january2027",
      );
      await expectSeason(page, locale, "january2027");
      await expectCtaHref(page, "#dates");
      await expect(page.locator("[data-optout]")).toBeVisible();
    });

    test("Dec 22 2026: leaving the campaign keeps the decorations", async ({
      page,
    }) => {
      await page.clock.setFixedTime(new Date("2026-12-22T11:00:00Z"));
      await page.goto(locale.path);
      await expectTheme(page, "christmas");

      await page.locator("[data-optout] button").click();

      await expect(page.locator("html")).toHaveAttribute(
        "data-season",
        "regular",
      );
      await expectSeason(page, locale, "regular");
      await expect(page.locator("[data-optout]")).toBeHidden();
      await expect(page.locator("#accueil h1")).toBeFocused();
      await expectTheme(page, "christmas");
      expect(
        await page.evaluate(() => sessionStorage.getItem("gb.theme")),
      ).toBeNull();
    });

    test("the header and hero scrims and the outlined button border follow the theme colours, and the theme opt-out restores navy", async ({
      page,
    }) => {
      const scrims = () =>
        page.evaluate(() => {
          const header = document.querySelector("header");
          const hero = document.querySelector("#accueil > div[aria-hidden]");
          // The calendar's download link: an outlined (secondary) button.
          const outlined = document.querySelector('#dates a[target="_blank"]');
          if (!header || !hero || !outlined) {
            throw new Error("header, hero scrim or outlined button missing");
          }
          return [
            getComputedStyle(header).backgroundImage,
            getComputedStyle(hero).backgroundImage,
            getComputedStyle(outlined).borderTopColor,
          ];
        });

      // Dec 15 2027: christmas theme, page at the top (header over the hero).
      await page.clock.setFixedTime(new Date("2027-12-15T11:00:00Z"));
      await page.goto(locale.path);
      await expectTheme(page, "christmas");
      const themed = await scrims();

      await page.locator("[data-theme-optout] button").click();
      await expectTheme(page, "regular");
      const regular = await scrims();

      for (let i = 0; i < 2; i++) {
        expect(themed[i]).toContain("gradient");
      }
      for (let i = 0; i < themed.length; i++) {
        expect(themed[i]).not.toBe(regular[i]);
      }
    });

    test("the snow falls and the fireworks spread: transforms change over time", async ({
      page,
    }) => {
      // motion's mini animator ignores the x / y shorthands, so a mounted
      // but motionless overlay is the failure this guards against.
      const transformOf = (selector: string) =>
        page
          .locator(selector)
          .first()
          .evaluate((el) => getComputedStyle(el).transform);

      await page.clock.setFixedTime(new Date("2027-12-15T11:00:00Z"));
      await page.goto(locale.path);
      await expectTheme(page, "christmas");
      const flakeBefore = await transformOf("[data-flake]");
      await page.waitForTimeout(500);
      const flakeAfter = await transformOf("[data-flake]");
      expect(flakeBefore).not.toBe("none");
      expect(flakeAfter).not.toBe(flakeBefore);

      await page.clock.setFixedTime(new Date("2027-12-31T11:00:00Z"));
      await page.goto(locale.path);
      await expectTheme(page, "newyear");
      // The first burst starts at 0.6 s and lasts 1.4 s.
      await page.waitForTimeout(1200);
      expect(await transformOf("[data-particle]")).not.toBe("none");
    });

    test("reduced motion: the theme dresses the palette but no effects mount", async ({
      browser,
    }) => {
      const context = await browser.newContext({ reducedMotion: "reduce" });
      const rmPage = await context.newPage();
      await rmPage.clock.setFixedTime(new Date("2027-12-15T11:00:00Z"));
      await rmPage.goto(locale.path);

      await expect(rmPage.locator("html")).toHaveAttribute(
        "data-theme",
        "christmas",
      );
      await expect(rmPage.locator("[data-seasonal-effects]")).toHaveCount(0);
      // The control still shows: it also undresses the palette.
      await expect(rmPage.locator("[data-theme-optout]")).toBeVisible();
      await context.close();
    });
  });
}
