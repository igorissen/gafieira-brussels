import { expect, test } from "@playwright/test";
import { CHANNELS } from "../content/channels";
import { collectConsoleErrors } from "./console";

/*
 * The contact smoke (#24), growing the shell smoke per #14. Both locales,
 * both projects (chromium 1280×800, webkit iPhone 13). Any console.error,
 * page error or hydration warning fails the test that saw it. Parity bar
 * (#14): content and behaviour parity — structure, links, the on-navy
 * button colours and reveal behaviour asserted here; the visual pass at
 * 375/768/1280 is the manual parity checklist of the verification slice
 * (#26). No visual snapshots (#11).
 */

const LOCALES = [
  {
    path: "/",
    title: "Rejoignez la communauté",
    leadPrefix: "Une question sur les cours",
    summer: "initiation découverte",
  },
  {
    path: "/en/",
    title: "Join our community",
    leadPrefix: "Questions about the classes",
    summer: "discovery initiation",
  },
] as const;

for (const locale of LOCALES) {
  test.describe(`contact ${locale.path}`, () => {
    test("renders the backdrop, the copy and the four channels with a clean console", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);

      // Pinned to a day outside every discovery campaign (2027-01-15 12:00
      // Brussels), so the regular copy holds whatever today's date is.
      await page.clock.setFixedTime(new Date("2027-01-15T11:00:00Z"));
      await page.goto(locale.path);

      const contact = page.locator("#contact");
      await contact.scrollIntoViewIfNeeded();
      await expect(contact).toBeVisible();
      await expect(contact.locator("h2")).toHaveText(locale.title);

      // The decorative hero/room backdrop, lazy like the prototype's.
      const img = contact.locator("img");
      await expect(img).toHaveAttribute("alt", "");
      await expect(img).toHaveAttribute("loading", "lazy");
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

      // The four channels from the content model, in order, with their
      // visible labels as accessible names.
      const links = contact.locator("a");
      await expect(links).toHaveCount(4);
      for (const [index, channel] of CHANNELS.entries()) {
        const link = links.nth(index);
        await expect(link).toHaveAttribute("href", channel.href);
        await expect(link).toHaveText(channel.label);
        if (channel.external) {
          await expect(link).toHaveAttribute("target", "_blank");
          await expect(link).toHaveAttribute("rel", "noopener");
        } else {
          await expect(link).not.toHaveAttribute("target", "_blank");
        }
      }

      // The lead slot carries the regular-season copy; the pre-paint summer
      // swap is the seasonal slice's (#25).
      const lead = contact.locator("[data-seasonal='contact.intro']");
      await expect(lead).toContainText(locale.leadPrefix);
      await expect(page.locator("body")).not.toContainText(locale.summer);

      expect(errors).toEqual([]);
    });

    test("inverts the channel buttons to cream on the navy section", async ({
      page,
    }, testInfo) => {
      test.skip(
        testInfo.project.name !== "chromium",
        "hover styles are asserted on the desktop project only",
      );
      await page.goto(locale.path);

      const contact = page.locator("#contact");
      await contact.scrollIntoViewIfNeeded();

      // The module's child colour inheritance (#24) must beat Button's
      // ink-based secondary utilities: the label reads the same cream as
      // the section's heading, not the ink the variant ships.
      const cream = await contact
        .locator("h2")
        .evaluate((el) => getComputedStyle(el).color);
      const navy = await contact.evaluate(
        (el) => getComputedStyle(el).backgroundColor,
      );
      const first = contact.locator("a").first();
      await expect(first).toHaveCSS("color", cream);

      await first.hover();
      await expect(first).toHaveCSS("background-color", cream);
      await expect(first).toHaveCSS("color", navy);
    });

    test("reveals on scroll and honours reduced motion", async ({ page }) => {
      await page.goto(locale.path);
      for (const element of await page
        .locator("#contact [data-reveal]")
        .all()) {
        await element.scrollIntoViewIfNeeded();
      }
      await expect(
        page.locator("#contact [data-reveal]:not(.is-revealed)"),
      ).toHaveCount(0);

      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(locale.path);
      await expect(
        page.locator("#contact [data-reveal]:not(.is-revealed)"),
      ).toHaveCount(0);
      await expect(page.locator("#contact h2")).toHaveCSS("opacity", "1");
    });
  });
}
