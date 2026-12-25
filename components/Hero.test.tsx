import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getDictionary } from "../content/dictionary";
import { Hero } from "./Hero";

/*
 * Render tests for the #accueil hero (#19). React's server renderer escapes
 * apostrophes as &#x27;, so copy assertions use apostrophe-free substrings.
 */
describe("Hero", () => {
  const fr = getDictionary("fr");
  const html = renderToStaticMarkup(<Hero locale="fr" />);

  it("renders the #accueil section with the display copy over the backdrop", () => {
    expect(html).toContain('id="accueil"');
    expect(html).toContain("<h1");
    expect(html).toContain('tabindex="-1"'); // the opt-out's focus target (#6)
    expect(html).toContain(fr.hero.title);
    expect(html).toContain(fr.hero.sub);
  });

  it("serves the hero/floor backdrop eager, high priority, 100vw, with the dictionary alt", () => {
    expect(html).toContain('src="/media/hero/floor-960.jpg"');
    expect(html).toContain('sizes="100vw"');
    expect(html).toContain('loading="eager"');
    expect(html).toMatch(/fetchpriority="high"/i);
    expect(html).toContain(`alt="${fr.hero.imageAlt}"`);
  });

  it("renders only the regular seasonal strings, marked for the pre-paint swap", () => {
    expect(html).toContain('data-seasonal="hero.subhead"');
    expect(html).toContain('data-seasonal="cta.hero"');
    expect(html).toContain("Envie de découvrir la Samba de Gafieira ?");
    expect(html).toContain(fr.seasonal["cta.hero"].regular);
    expect(html).not.toContain("Cet été");
    expect(html).not.toContain(fr.seasonal["cta.hero"].summer);
    expect(html).not.toContain(fr.seasonal["cta.header"].summer);
  });

  it("carries the opt-out markup, hidden by CSS until the seasonal slice", () => {
    expect(html).toContain("data-optout");
    expect(html).toContain(fr.optout.text);
    expect(html).toContain(fr.optout.link);
    expect(html).toContain("<button");
  });

  it("carries the theme opt-out button, hidden by CSS until a theme is active (#30)", () => {
    expect(html).toContain("data-theme-optout");
    expect(html).toContain(fr.themeOptout.button);
  });

  it("staggers the reveal down the content column (0/80/160/240/320/400 ms)", () => {
    for (const delay of [
      "[--d:80ms]",
      "[--d:160ms]",
      "[--d:240ms]",
      "[--d:320ms]",
      "[--d:400ms]",
    ]) {
      expect(html).toContain(delay);
    }
    expect(html.match(/data-reveal/g)).toHaveLength(6);
  });

  it("renders the English copy from the English dictionary", () => {
    const en = getDictionary("en");
    const english = renderToStaticMarkup(<Hero locale="en" />);
    expect(english).toContain(en.hero.title);
    expect(english).toContain("Want to discover Samba de Gafieira?");
    expect(english).toContain(en.seasonal["cta.hero"].regular);
    expect(english).not.toContain("This summer");
    expect(english).toContain(`alt="${en.hero.imageAlt}"`);
  });
});
