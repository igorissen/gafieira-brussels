import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getDictionary } from "../content/dictionary";
import { Dates } from "./Dates";

/*
 * Render tests for the #dates section (#23). React's server renderer
 * escapes apostrophes as &#x27;, so copy assertions use apostrophe-free
 * substrings. The Calendar island renders its initial state (default
 * venue: maalbeek) under the server renderer.
 */
describe("Dates", () => {
  const fr = getDictionary("fr");
  const html = renderToStaticMarkup(<Dates locale="fr" />);

  it("renders the #dates section with the dictionary title", () => {
    expect(html).toContain('id="dates"');
    expect(html).toContain("<h2");
    expect(html).toContain(fr.dates.title);
  });

  it("composes the Calendar island with the venue switch and download link", () => {
    expect(html).toContain('role="group"');
    expect(html).toContain(fr.dates.switch.maalbeek);
    expect(html).toContain(fr.dates.switch.sister);
    expect(html).toContain(fr.dates.download);
  });

  it("renders the structured price line from PRICES and the dictionary", () => {
    expect(html).toContain("Tarif :");
    expect(html).toContain("10 €/h");
    expect(html).toContain("12 €/h");
  });

  it("renders the maalbeek season calendar (default venue)", () => {
    // 10 month cards for the full Sep 2026 → Jun 2027 season.
    const monthArticles = html.match(/<article/g);
    expect(monthArticles).toHaveLength(10);
    expect(html).toContain(fr.dates.months[8]); // septembre
    expect(html).toContain(fr.dates.months[5]); // juin
  });

  it("staggers the reveal nodes", () => {
    // h2, toolbar, lead, price, schedule (legend + grid), — the Calendar
    // island carries its own data-reveal attributes.
    expect(html.match(/data-reveal/g)!.length).toBeGreaterThanOrEqual(5);
  });

  it("renders the English copy from the English dictionary", () => {
    const en = getDictionary("en");
    const english = renderToStaticMarkup(<Dates locale="en" />);
    expect(english).toContain('id="dates"');
    expect(english).toContain(en.dates.title);
    expect(english).toContain(en.dates.switch.maalbeek);
    expect(english).toContain(en.dates.download);
    expect(english).toContain("Price:");
  });
});
