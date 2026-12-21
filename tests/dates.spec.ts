import { expect, test } from "@playwright/test";
import { CALENDAR_URL } from "../content/links";
import { SCHEDULE } from "../content/schedule";
import { collectConsoleErrors } from "./console";

/*
 * The dates smoke (#23), growing the shell smoke per #14. Both locales,
 * both projects (chromium 1280×800, webkit iPhone 13). Any console.error,
 * page error or hydration warning fails the test that saw it. Parity bar
 * (#14): content and behaviour parity — structure, venue switch, legend,
 * month grid and reveal behaviour asserted here; the visual pass at
 * 375/768/1280 is the manual parity checklist of the verification slice
 * (#26). No visual snapshots (#11).
 */

const LOCALES = [
  {
    path: "/",
    title: "Dates des cours",
    switchAriaLabel: "Lieu",
    maalbeekLabel: "GC de Maalbeek",
    sisterLabel: "The Sister Brussels Café",
    downloadLabel: "Ajouter au calendrier",
    leadPrefix: "Voici toutes les dates",
    legendDebutant: "Cours débutant",
    legendIntermediaire: "Cours intermédiaire",
    legendCoursAvance: "Cours avancé + pratique",
    legendPratique: "Pratique",
    legendDecouverte: "Initiation découverte + pratique",
    discoveryNote: "4 et 7 janvier : initiation découverte gratuite",
    sisterNote: "Les dates de janvier à juin seront annoncées prochainement.",
    september: "septembre",
    december: "décembre",
    monday: "lun.",
  },
  {
    path: "/en/",
    title: "Class dates",
    switchAriaLabel: "Venue",
    maalbeekLabel: "GC de Maalbeek",
    sisterLabel: "The Sister Brussels Café",
    downloadLabel: "Add to calendar",
    leadPrefix: "Here are all the season",
    legendDebutant: "Beginner class",
    legendIntermediaire: "Intermediate class",
    legendCoursAvance: "Advanced class + practice",
    legendPratique: "Practice",
    legendDecouverte: "Discovery initiation + practice",
    discoveryNote: "4 and 7 January: free discovery initiation",
    sisterNote: "January to June dates will be announced soon.",
    september: "September",
    december: "December",
    monday: "Mon",
  },
] as const;

for (const locale of LOCALES) {
  test.describe(`dates ${locale.path}`, () => {
    test("renders the section, venue switch, download link and maalbeek calendar with a clean console", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);

      await page.goto(locale.path);

      const dates = page.locator("#dates");
      await dates.scrollIntoViewIfNeeded();
      await expect(dates).toBeVisible();
      await expect(dates.locator("h2")).toHaveText(locale.title);

      // Venue switch: two buttons, maalbeek pressed by default.
      const switchGroup = dates.locator("[role=group]");
      await expect(switchGroup).toHaveAttribute(
        "aria-label",
        locale.switchAriaLabel,
      );
      const buttons = switchGroup.locator("button");
      await expect(buttons).toHaveCount(2);
      await expect(buttons.nth(0)).toHaveText(locale.maalbeekLabel);
      await expect(buttons.nth(0)).toHaveAttribute("aria-pressed", "true");
      await expect(buttons.nth(1)).toHaveText(locale.sisterLabel);
      await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "false");

      // Download link: the shared iCloud calendar URL.
      const download = dates.locator(`a[href="${CALENDAR_URL}"]`);
      await expect(download).toHaveAttribute("target", "_blank");
      await expect(download).toHaveAttribute("rel", "noopener");
      await expect(download).toContainText(locale.downloadLabel);

      // Lead.
      await expect(dates).toContainText(locale.leadPrefix);

      // Maalbeek legend: deux slots from PROGRAMME.
      await expect(dates).toContainText(locale.legendDebutant);
      await expect(dates).toContainText(locale.legendIntermediaire);

      // Maalbeek season: 10 month cards (Sep 2026 → Jun 2027).
      const months = dates.locator("article");
      await expect(months).toHaveCount(10);
      await expect(months.first()).toContainText(locale.september);
      await expect(months.first()).toContainText("2026");

      // Session days carry a tooltip; non-session days do not.
      const sessionDays = dates.locator("[title]");
      const expectedSessions = SCHEDULE.maalbeek.length;
      await expect(sessionDays).toHaveCount(expectedSessions);

      // The Sister note is hidden for the default maalbeek venue.
      await expect(dates).not.toContainText(locale.sisterNote);

      expect(errors).toEqual([]);
    });

    test("switches to the Sister venue: legend, calendar and note update", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);

      await page.goto(locale.path);
      const dates = page.locator("#dates");
      await dates.scrollIntoViewIfNeeded();

      // Click the Sister button.
      const sisterButton = dates.locator("[role=group] button", {
        hasText: locale.sisterLabel,
      });
      await sisterButton.click();

      // Aria-pressed flips.
      await expect(sisterButton).toHaveAttribute("aria-pressed", "true");
      const maalbeekButton = dates.locator("[role=group] button", {
        hasText: locale.maalbeekLabel,
      });
      await expect(maalbeekButton).toHaveAttribute("aria-pressed", "false");

      // Legend updates to the Sister programme.
      await expect(dates).toContainText(locale.legendCoursAvance);
      await expect(dates).toContainText(locale.legendPratique);
      await expect(dates).not.toContainText(locale.legendDebutant);

      // Sister season: 4 month cards (Sep 2026 → Dec 2026).
      const months = dates.locator("article");
      await expect(months).toHaveCount(4);

      // Sister session days carry tooltips.
      const sessionDays = dates.locator("[title]");
      await expect(sessionDays).toHaveCount(SCHEDULE.sister.length);

      // The Sister partial-season note appears.
      await expect(dates).toContainText(locale.sisterNote);

      expect(errors).toEqual([]);
    });

    test("persists the venue choice across reloads via gb.venue", async ({
      page,
    }) => {
      await page.goto(locale.path);
      const dates = page.locator("#dates");
      await dates.scrollIntoViewIfNeeded();

      // Switch to Sister.
      await dates
        .locator("[role=group] button", { hasText: locale.sisterLabel })
        .click();

      // Reload: the Sister venue is restored from localStorage.
      await page.reload();
      await dates.scrollIntoViewIfNeeded();
      const sisterButton = dates.locator("[role=group] button", {
        hasText: locale.sisterLabel,
      });
      await expect(sisterButton).toHaveAttribute("aria-pressed", "true");
      await expect(dates.locator("article")).toHaveCount(4);

      // Switch back to maalbeek and reload: maalbeek is restored.
      await dates
        .locator("[role=group] button", { hasText: locale.maalbeekLabel })
        .click();
      await page.reload();
      await dates.scrollIntoViewIfNeeded();
      const maalbeekButton = dates.locator("[role=group] button", {
        hasText: locale.maalbeekLabel,
      });
      await expect(maalbeekButton).toHaveAttribute("aria-pressed", "true");
      await expect(dates.locator("article")).toHaveCount(10);
    });

    test("venue switch works with the keyboard", async ({ page }) => {
      await page.goto(locale.path);
      const dates = page.locator("#dates");
      await dates.scrollIntoViewIfNeeded();

      const maalbeekButton = dates.locator("[role=group] button", {
        hasText: locale.maalbeekLabel,
      });
      const sisterButton = dates.locator("[role=group] button", {
        hasText: locale.sisterLabel,
      });

      // Focus the Sister button directly (Tab navigation varies by platform:
      // mobile WebKit does not move focus with Tab). The assertion that
      // matters is that a keyboard user can activate the switch.
      await sisterButton.focus();
      await expect(sisterButton).toBeFocused();

      // Enter activates it.
      await page.keyboard.press("Enter");
      await expect(sisterButton).toHaveAttribute("aria-pressed", "true");
      await expect(dates.locator("article")).toHaveCount(4);

      // Space also activates (native button behaviour).
      await maalbeekButton.focus();
      await page.keyboard.press(" ");
      await expect(maalbeekButton).toHaveAttribute("aria-pressed", "true");
      await expect(dates.locator("article")).toHaveCount(10);
    });

    test("highlights the current month card and today's cell (Brussels clock)", async ({
      page,
    }) => {
      // Fixed at 2026-12-21 13:00 Brussels (12:00 UTC, winter time). The
      // clock is faked before navigation so the mount effect reads it.
      await page.clock.setFixedTime(new Date("2026-12-21T12:00:00Z"));
      await page.goto(locale.path);
      const dates = page.locator("#dates");
      await dates.scrollIntoViewIfNeeded();

      // Exactly one current month card: December 2026.
      const currentMonths = dates.locator("article[aria-current]");
      await expect(currentMonths).toHaveCount(1);
      await expect(currentMonths.first()).toContainText(locale.december);
      await expect(currentMonths.first()).toContainText("2026");

      // Exactly one "today" cell: the 21st, marked for assistive tech.
      const todayCells = dates.locator('[aria-current="date"]');
      await expect(todayCells).toHaveCount(1);
      await expect(todayCells.first()).toHaveText("21");
    });

    test("shows no current-month highlight outside the season (fail-closed)", async ({
      page,
    }) => {
      // 2027-07-15: the summer break, outside both venues' schedules.
      await page.clock.setFixedTime(new Date("2027-07-15T12:00:00Z"));
      await page.goto(locale.path);
      const dates = page.locator("#dates");
      await dates.scrollIntoViewIfNeeded();

      await expect(dates.locator("article[aria-current]")).toHaveCount(0);
      await expect(dates.locator('[aria-current="date"]')).toHaveCount(0);
    });

    test("marks no current month for a venue whose season has ended", async ({
      page,
    }) => {
      // 2027-01-15: maalbeek's schedule runs to Jun 2027, the Sister's ended
      // in Dec 2026 — the Sister grid shows no current month.
      await page.clock.setFixedTime(new Date("2027-01-15T12:00:00Z"));
      await page.goto(locale.path);
      const dates = page.locator("#dates");
      await dates.scrollIntoViewIfNeeded();

      await expect(dates.locator("article[aria-current]")).toHaveCount(1);

      await dates
        .locator("[role=group] button", { hasText: locale.sisterLabel })
        .click();
      await expect(dates.locator("article")).toHaveCount(4);
      await expect(dates.locator("article[aria-current]")).toHaveCount(0);
      await expect(dates.locator('[aria-current="date"]')).toHaveCount(0);
    });

    test("shows 4 and 7 January as discovery days, with the note until the 7th", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);
      // 2027-01-07 12:00 Brussels: the last discovery day.
      await page.clock.setFixedTime(new Date("2027-01-07T11:00:00Z"));
      await page.goto(locale.path);
      const dates = page.locator("#dates");
      await dates.scrollIntoViewIfNeeded();

      await expect(dates.locator("[data-discovery-note]")).toContainText(
        locale.discoveryNote,
      );
      await expect(
        dates.locator("li", { hasText: locale.legendDecouverte }),
      ).toContainText("19:30–21:30");

      const discoveryDays = dates.locator(
        `[title="${locale.legendDecouverte} 19:30–21:30"]`,
      );
      await expect(discoveryDays).toHaveCount(2);
      await expect(discoveryDays.nth(0)).toHaveText("4");
      await expect(discoveryDays.nth(1)).toHaveText("7");

      // 18 January stays a beginner + intermediate evening.
      const january = dates.locator("article", { hasText: "2027" }).first();
      await expect(
        january.locator("span", { hasText: /^18$/ }),
      ).toHaveAttribute("title", new RegExp(locale.legendDebutant));

      // The Sister has no discovery days: no note there.
      await dates
        .locator("[role=group] button", { hasText: locale.sisterLabel })
        .click();
      await expect(dates.locator("[data-discovery-note]")).toHaveCount(0);
      expect(errors).toEqual([]);
    });

    test("hides the discovery note once 7 January has passed", async ({
      page,
    }) => {
      // 2027-01-08 00:00 Brussels.
      await page.clock.setFixedTime(new Date("2027-01-07T23:00:00Z"));
      await page.goto(locale.path);
      const dates = page.locator("#dates");
      await dates.scrollIntoViewIfNeeded();

      await expect(dates.locator("article").first()).toBeVisible();
      await expect(dates.locator("[data-discovery-note]")).toHaveCount(0);
    });

    test("reveals on scroll and honours reduced motion", async ({ page }) => {
      await page.goto(locale.path);
      for (const element of await page.locator("#dates [data-reveal]").all()) {
        await element.scrollIntoViewIfNeeded();
      }
      await expect(
        page.locator("#dates [data-reveal]:not(.is-revealed)"),
      ).toHaveCount(0);

      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(locale.path);
      await expect(
        page.locator("#dates [data-reveal]:not(.is-revealed)"),
      ).toHaveCount(0);
      await expect(page.locator("#dates h2")).toHaveCSS("opacity", "1");
    });
  });
}
