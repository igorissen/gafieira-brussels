import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getDictionary } from "../content/dictionary";
import { Professeur } from "./Professeur";

/*
 * Render tests for the #professeur section (#21). React's server renderer
 * escapes apostrophes as &#x27;, so copy assertions use apostrophe-free
 * substrings.
 */
describe("Professeur", () => {
  const fr = getDictionary("fr");
  const html = renderToStaticMarkup(<Professeur locale="fr" />);

  it("renders the #professeur section on the surface background with the h2", () => {
    expect(html).toContain('id="professeur"');
    expect(html).toContain("bg-surface");
    expect(html).toContain("<h2");
    expect(html).toContain(fr.prof.title);
  });

  it("serves the portrait/teacher 4:5 crop with the #8 placement and dictionary alt", () => {
    expect(html).toContain('src="/media/portrait/teacher-600.jpg"');
    expect(html).toContain('sizes="(min-width:820px) 440px, 100vw"');
    expect(html).toContain(`alt="${fr.prof.imageAlt}"`);
    // The 4:5 aspect ratio wrapper and the cover/top object positioning.
    expect(html).toContain("aspect-[4/5]");
    expect(html).toContain("object-cover");
    expect(html).toContain("object-top");
  });

  it("renders the offset border behind the photo (the prototype's ::before)", () => {
    // Mobile: translate(0, 14px); at the 820px breakpoint: translate(14px, 14px).
    expect(html).toContain("before:translate-y-[14px]");
    expect(html).toContain("md:before:translate-x-[14px]");
    expect(html).toContain("before:border-line");
    expect(html).toContain("before:rounded-card");
  });

  it("renders the name and bio from the dictionary", () => {
    expect(html).toContain(fr.prof.name);
    // Apostrophe-free substring of the bio.
    expect(html).toContain("moi c");
    expect(html).toContain("Samba de Gafieira en 2010");
  });

  it("staggers three reveal nodes: h2 and photo at 0, text at 80 ms", () => {
    expect(html.match(/data-reveal/g)).toHaveLength(3);
    expect(html).toContain("[--d:80ms]");
    expect(html).not.toContain("data-seasonal");
  });

  it("uses the prototype's grid: single column, 5fr/6fr at the 820px breakpoint", () => {
    expect(html).toContain("md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]");
    expect(html).toContain("md:items-center");
    expect(html).toContain("md:gap-[3.5rem]");
  });

  it("renders the English copy from the English dictionary", () => {
    const en = getDictionary("en");
    const english = renderToStaticMarkup(<Professeur locale="en" />);
    expect(english).toContain(en.prof.title);
    expect(english).toContain(en.prof.name);
    expect(english).toContain("I discovered Samba de Gafieira in 2010");
    expect(english).toContain(`alt="${en.prof.imageAlt}"`);
  });
});
