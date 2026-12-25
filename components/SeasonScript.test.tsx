import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getDictionary } from "../content/dictionary";
import {
  CAMPAIGNS,
  SEASON_STORAGE_KEY,
  SUMMER_WINDOW,
  THEME_WINDOWS,
} from "../content/season";
import type { SeasonalSlot } from "../content/types";
import { SeasonScript } from "./SeasonScript";

/*
 * Render tests for the SeasonScript (#6, #25). String assertions on the
 * rendered <script>, matching the repo's render-test pattern: the serialized
 * window, storage key and summer strings all come from the same modules the
 * tests import, so they cannot drift. Runtime behaviour (real Intl, real
 * sessionStorage, real CSS, the opt-out click) is covered by the Playwright
 * spec in tests/seasonal.spec.ts.
 *
 * The inline byte ceiling was raised from 2048 to 2560 in the seasonal
 * themes slice: the theme axis (windows, wrap-around comparison, the
 * data-theme attribute and its opt-out reset) costs ~400 raw bytes. The
 * same ceiling lives in scripts/check-budget.mjs and budgets.json.
 */

/** The inline script's raw-byte ceiling, mirrored in check-budget.mjs. */
const INLINE_SEASON_CEILING = 2560;

const SLOTS: readonly SeasonalSlot[] = [
  "cta.header",
  "hero.subhead",
  "cta.hero",
  "lieux.note",
  "contact.intro",
];

/** Extract the inline script body from the rendered SeasonScript. */
function extractScript(locale: "fr" | "en"): string {
  const html = renderToStaticMarkup(<SeasonScript locale={locale} />);
  const match = /<script[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (!match) throw new Error("SeasonScript did not render a <script>");
  return match[1];
}

describe("SeasonScript", () => {
  it("renders a single inline <script> with no src", () => {
    const html = renderToStaticMarkup(<SeasonScript locale="fr" />);
    expect(html).toContain("<script");
    expect(html).not.toContain("src=");
    expect(html).toContain("data-season-script");
  });

  it("serializes every campaign window from content/season.ts — no date literals", () => {
    const script = extractScript("fr");
    for (const w of CAMPAIGNS) {
      const href = w.ctaHref === "#contact" ? 0 : JSON.stringify(w.ctaHref);
      expect(script).toContain(
        `[${w.start},${w.end},${JSON.stringify(w.campaign)},${href}]`,
      );
    }
    expect(script).toContain(JSON.stringify(SUMMER_WINDOW.timeZone));
  });

  it("serializes every theme window from content/season.ts — no date literals", () => {
    const script = extractScript("fr");
    for (const w of THEME_WINDOWS) {
      expect(script).toContain(
        `[${w.start},${w.end},${JSON.stringify(w.theme)}]`,
      );
    }
  });

  it("serializes the January strings that differ from summer, once", () => {
    for (const locale of ["fr", "en"] as const) {
      const script = extractScript(locale);
      const dict = getDictionary(locale);
      for (const slot of SLOTS) {
        const january = JSON.stringify(dict.seasonal[slot].january2027);
        const count = script.split(january).length - 1;
        expect(count, `${locale}:${slot}`).toBe(1);
      }
    }
  });

  it("serializes the storage key from content/season.ts", () => {
    const script = extractScript("fr");
    expect(script).toContain(JSON.stringify(SEASON_STORAGE_KEY));
  });

  it("serializes all five FR summer strings", () => {
    const script = extractScript("fr");
    const dict = getDictionary("fr");
    for (const slot of SLOTS) {
      expect(script).toContain(JSON.stringify(dict.seasonal[slot].summer));
    }
  });

  it("serializes all five EN summer strings", () => {
    const script = extractScript("en");
    const dict = getDictionary("en");
    for (const slot of SLOTS) {
      expect(script).toContain(JSON.stringify(dict.seasonal[slot].summer));
    }
  });

  it("does not serialize the regular strings (server renders those)", () => {
    const script = extractScript("fr");
    const dict = getDictionary("fr");
    for (const slot of SLOTS) {
      expect(script).not.toContain(JSON.stringify(dict.seasonal[slot].regular));
    }
  });

  it("FR script stays within the inline byte budget (raw bytes)", () => {
    const script = extractScript("fr");
    const bytes = new TextEncoder().encode(script).length;
    expect(bytes).toBeLessThan(INLINE_SEASON_CEILING);
  });

  it("EN script stays within the inline byte budget (raw bytes)", () => {
    const script = extractScript("en");
    const bytes = new TextEncoder().encode(script).length;
    expect(bytes).toBeLessThan(INLINE_SEASON_CEILING);
  });

  it("the script sets data-season on the html element", () => {
    const script = extractScript("fr");
    expect(script).toContain('setAttribute("data-season"');
  });

  it("the script sets data-theme on the html element", () => {
    const script = extractScript("fr");
    expect(script).toContain('setAttribute("data-theme",t)');
  });

  it("the opt-out resets data-theme as well as data-season", () => {
    const script = extractScript("fr");
    expect(script).toContain('setAttribute("data-theme","regular")');
  });

  it("the script handles theme windows that wrap the year boundary", () => {
    const script = extractScript("fr");
    // start <= end ? inside : either end matches (New Year 1231 → 102)
    expect(script).toContain("w[0]<=w[1]?");
  });

  it("the script reads sessionStorage for the opt-out", () => {
    const script = extractScript("fr");
    expect(script).toContain("sessionStorage.getItem");
  });

  it("the script writes sessionStorage on opt-out", () => {
    const script = extractScript("fr");
    expect(script).toContain("sessionStorage.setItem");
  });

  it("the script delegates clicks on the opt-out button", () => {
    const script = extractScript("fr");
    expect(script).toContain("addEventListener");
    expect(script).toContain("[data-optout] button");
  });

  it("the script moves focus to the hero h1 on opt-out", () => {
    const script = extractScript("fr");
    expect(script).toContain("h1[tabindex='-1']");
    expect(script).toContain(".focus()");
  });

  it("the script computes Brussels time via Intl", () => {
    const script = extractScript("fr");
    expect(script).toContain("Intl.DateTimeFormat");
    expect(script).toContain("Europe/Brussels");
  });

  it("the script fails closed on error (try/catch around the window check)", () => {
    const script = extractScript("fr");
    expect(script).toContain("try{");
    expect(script).toContain("catch");
  });
});
