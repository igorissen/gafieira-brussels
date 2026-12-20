import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getDictionary } from "../content/dictionary";
import { VENUES } from "../content/venues";
import { Lieux } from "./Lieux";

/*
 * Render tests for the #lieux section (#22). React's server renderer
 * escapes apostrophes as &#x27; and & as &amp;, so copy assertions use
 * apostrophe-free substrings and URLs their escaped form.
 */
describe("Lieux", () => {
  const fr = getDictionary("fr");
  const html = renderToStaticMarkup(<Lieux locale="fr" />);

  it("renders the #lieux section on the canvas background with the h2", () => {
    // The prototype's .section.lieux carries no section--surface: no bg
    // utility on the section itself, only the section padding.
    expect(html).toContain('<section id="lieux" class="py-section">');
    expect(html).toContain("<h2");
    expect(html).toContain(fr.lieux.title);
  });

  it("renders both venue cards in the prototype's reading order", () => {
    expect(html.match(/<article/g)).toHaveLength(2);
    const sister = html.indexOf(VENUES.sister.name);
    const maalbeek = html.indexOf(VENUES.maalbeek.name);
    expect(sister).toBeGreaterThan(-1);
    expect(maalbeek).toBeGreaterThan(-1);
    expect(sister).toBeLessThan(maalbeek);
  });

  it("renders each card's days and address from the dictionary", () => {
    expect(html).toContain(fr.lieux.venues.sister.days);
    expect(html).toContain(fr.lieux.venues.sister.address);
    expect(html).toContain(fr.lieux.venues.maalbeek.days);
    expect(html).toContain(fr.lieux.venues.maalbeek.address);
  });

  it("links each card to its explicit mapsUrl, outbound and noopener", () => {
    for (const venue of Object.values(VENUES)) {
      // renderToStaticMarkup escapes & in attribute values.
      expect(html).toContain(`href="${venue.mapsUrl.replace(/&/g, "&amp;")}"`);
    }
    expect(html.match(/target="_blank"/g)).toHaveLength(2);
    expect(html.match(/rel="noopener"/g)).toHaveLength(2);
    expect(html).toContain(fr.lieux.mapsLabel);
  });

  it("carries the venue note slot with the regular-season copy only", () => {
    expect(html).toContain('data-seasonal="lieux.note"');
    // Apostrophe-free substrings of the regular copy.
    expect(html).toContain("Les cours se donnent");
    expect(html).toContain("prochaines dates");
    // The summer copy stays in the dictionary, unrendered (#25 owns it).
    expect(html).not.toContain("initiation");
  });

  it("styles the cards and note as the prototype's bordered surface panels", () => {
    expect(html).toContain("rounded-card border border-line bg-surface");
    expect(html).toContain("rounded-panel border border-line bg-surface");
    expect(html).toContain("text-center");
  });

  it("uses the prototype's grid: single column, two equal columns at 720px", () => {
    expect(html).toContain("grid gap-[1.6rem] sm:grid-cols-2");
  });

  it("staggers four reveal nodes: 0 everywhere but 90 ms on the second card", () => {
    expect(html.match(/data-reveal/g)).toHaveLength(4);
    expect(html.match(/\[--d:90ms\]/g)).toHaveLength(1);
  });

  it("renders the English copy from the English dictionary", () => {
    const en = getDictionary("en");
    const english = renderToStaticMarkup(<Lieux locale="en" />);
    expect(english).toContain(en.lieux.title);
    expect(english).toContain(en.lieux.venues.sister.days);
    expect(english).toContain(en.lieux.venues.maalbeek.days);
    expect(english).toContain(en.lieux.mapsLabel);
    // Proper nouns are identical in both locales.
    expect(english).toContain(VENUES.sister.name);
    expect(english).toContain(VENUES.maalbeek.name);
    expect(english).toContain(en.seasonal["lieux.note"].regular);
  });
});
