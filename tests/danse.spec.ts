import { expect, test } from "@playwright/test";
import { collectConsoleErrors } from "./console";

/*
 * The danse smoke (#20), growing the shell smoke per #14. Both locales,
 * both projects (chromium 1280×800, webkit iPhone 13). Any console.error,
 * page error or hydration warning fails the test that saw it. Parity bar
 * (#14): content and behaviour parity — structure, loading, reveal and
 * video-island behaviour asserted here; the visual pass at 375/768/1280 is
 * the manual parity checklist of the verification slice (#26). No visual
 * snapshots (#11).
 *
 * Playback itself is asserted on Chromium only: Playwright's WebKit ships
 * without the proprietary H.264/AAC codecs, so the MP4 cannot play there.
 * WebKit still asserts the island's markup, poster and overlay.
 */

const LOCALES = [
  {
    path: "/",
    eyebrow: "La danse",
    title: "est-ce que la Samba de Gafieira",
    lead: "danse de couple br",
    points: [
      "Une danse élégante",
      "Souvent comparée au tango",
      "Elle se danse sur les rythmes",
    ],
    alts: [
      "Couple dansant la Samba de Gafieira à Bruxelles",
      "Couple en passe de Samba de Gafieira",
    ],
    playLabel: "Lire la vidéo",
  },
  {
    path: "/en/",
    eyebrow: "The dance",
    title: "What is Samba de Gafieira?",
    lead: "Brazilian partner dance born",
    points: [
      "An elegant, joyful dance",
      "Often compared to Argentine tango",
      "It is danced to samba",
    ],
    alts: [
      "Couple dancing Samba de Gafieira in Brussels",
      "Couple in a Samba de Gafieira move",
    ],
    playLabel: "Play video",
  },
] as const;

for (const locale of LOCALES) {
  test.describe(`danse ${locale.path}`, () => {
    test("renders the section copy, photos and video island with a clean console", async ({
      page,
    }) => {
      const errors = collectConsoleErrors(page);

      await page.goto(locale.path);

      const danse = page.locator("#danse");
      await expect(danse).toBeVisible();
      await expect(danse.locator("p").first()).toHaveText(locale.eyebrow);
      await expect(danse.locator("h2")).toContainText(locale.title);
      await expect(danse.locator("p").nth(1)).toContainText(locale.lead);

      const points = danse.locator("ol li");
      await expect(points).toHaveCount(3);
      for (const [index, prefix] of locale.points.entries()) {
        await expect(points.nth(index)).toContainText(prefix);
      }

      const images = danse.locator("img");
      await expect(images).toHaveCount(2);
      await expect(images.nth(0)).toHaveAttribute("alt", locale.alts[0]);
      await expect(images.nth(0)).toHaveAttribute(
        "sizes",
        "(min-width:1024px) 380px, 100vw",
      );
      await expect(images.nth(1)).toHaveAttribute("alt", locale.alts[1]);
      await expect(images.nth(1)).toHaveAttribute(
        "sizes",
        "(min-width:1024px) 213px, 56vw",
      );
      // Both photos are loading="lazy" below the fold: a visitor scrolls
      // them into view before they load, so the test does the same.
      for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await expect
          .poll(() =>
            image.evaluate(
              (el) =>
                (el as HTMLImageElement).complete &&
                (el as HTMLImageElement).naturalWidth > 0,
            ),
          )
          .toBe(true);
      }

      const video = danse.locator("video");
      await expect(video).toHaveAttribute("src", "/media/video/gafieira.mp4");
      await expect(video).toHaveAttribute(
        "poster",
        "/media/video/gafieira-poster.jpg",
      );
      await expect(video).toHaveAttribute("preload", "none");
      await expect(video).toHaveAttribute("playsinline", "");
      await expect(video).toHaveAttribute("controls", "");

      const overlay = danse.locator("button");
      await expect(overlay).toHaveCount(1);
      await expect(overlay).toHaveAttribute("aria-label", locale.playLabel);
      await expect(overlay).toBeVisible();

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
      // downshift on resize is not observable. Both placements bottom out
      // on the 750 step — at 1280 that proves `sizes` is honoured (100vw
      // would select 1600), at 375 it proves the mobile slot.
      for (const width of [1280, 375] as const) {
        const page = await browser.newPage({
          viewport: { width, height: 800 },
        });
        await page.goto(locale.path);
        const images = page.locator("#danse img");
        await expect
          .poll(() =>
            images.nth(0).evaluate((el) => (el as HTMLImageElement).currentSrc),
          )
          .toContain("action/couple-750.");
        await expect
          .poll(() =>
            images.nth(1).evaluate((el) => (el as HTMLImageElement).currentSrc),
          )
          .toContain("action/floor-750.");
        await page.close();
      }
    });

    test("reveals on scroll and honours reduced motion", async ({ page }) => {
      await page.goto(locale.path);
      // A visitor scrolls through the section: each reveal node enters the
      // viewport in turn. The section is taller than a phone viewport, so
      // a single scrollIntoView on #danse would leave the lower nodes
      // unobserved — walk them one by one, as a scroll would.
      for (const element of await page.locator("#danse [data-reveal]").all()) {
        await element.scrollIntoViewIfNeeded();
      }
      await expect(
        page.locator("#danse [data-reveal]:not(.is-revealed)"),
      ).toHaveCount(0);

      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(locale.path);
      await expect(
        page.locator("#danse [data-reveal]:not(.is-revealed)"),
      ).toHaveCount(0);
      await expect(page.locator("#danse h2")).toHaveCSS("opacity", "1");
    });

    test("plays from the keyboard, tracks pause and ended, keeps a clean console", async ({
      page,
    }, testInfo) => {
      test.skip(
        testInfo.project.name !== "chromium",
        "H.264 playback is asserted on Chromium only — Playwright WebKit ships without the proprietary codecs",
      );
      const errors = collectConsoleErrors(page);

      await page.goto(locale.path);
      const danse = page.locator("#danse");
      await danse.scrollIntoViewIfNeeded();

      const video = danse.locator("video");
      const overlay = danse.locator("button");

      // Keyboard operability: focus the overlay and press Enter.
      await overlay.focus();
      await page.keyboard.press("Enter");
      await expect
        .poll(() => video.evaluate((el) => (el as HTMLVideoElement).paused))
        .toBe(false);
      // The overlay hides on play and focus moves to the video's controls
      // rather than dropping to <body> (#20's flagged deviation).
      await expect(overlay).toHaveCount(0);
      await expect
        .poll(() =>
          page.evaluate(() => document.activeElement?.tagName.toLowerCase()),
        )
        .toBe("video");

      // Pause (as the native controls would) brings the overlay back.
      await video.evaluate((el) => (el as HTMLVideoElement).pause());
      await expect(overlay).toHaveCount(1);
      await expect(overlay).toBeVisible();

      // Ended brings it back too. The local server has no Range support
      // (Render does, #8), so seeking resets playback to 0 — reach the end
      // at 16× playback rate instead (~2.8 s of media for the 44 s MP4).
      // Generous timeouts: under parallel load the decoder may not keep
      // up with 16× in wall-clock time.
      await video.evaluate((el) => {
        (el as HTMLVideoElement).playbackRate = 16;
      });
      await overlay.click();
      await expect
        .poll(() => video.evaluate((el) => (el as HTMLVideoElement).paused), {
          timeout: 10_000,
        })
        .toBe(false);
      await expect
        .poll(() => video.evaluate((el) => (el as HTMLVideoElement).ended), {
          timeout: 20_000,
        })
        .toBe(true);
      await expect(overlay).toHaveCount(1);
      await expect(overlay).toBeVisible();

      expect(errors).toEqual([]);
    });
  });
}
