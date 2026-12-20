import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getDictionary } from "../content/dictionary";
import { Danse } from "./Danse";

/*
 * Render tests for the #danse section (#20). React's server renderer
 * escapes apostrophes as &#x27;, so copy assertions use apostrophe-free
 * substrings. The VideoFigure island renders its initial state (overlay
 * up) under the server renderer; its interactions are Playwright's.
 */
describe("Danse", () => {
  const fr = getDictionary("fr");
  const html = renderToStaticMarkup(<Danse locale="fr" />);

  it("renders the #danse section with the eyebrow, heading and lead", () => {
    expect(html).toContain('id="danse"');
    expect(html).toContain(fr.danse.eyebrow);
    // Apostrophe-free substring of "Qu'est-ce que la Samba de Gafieira ?"
    expect(html).toContain("est-ce que la Samba de Gafieira");
    expect(html).toContain("danse de couple br");
  });

  it("renders the three points as a counter-numbered list with the prototype stagger", () => {
    expect(html).toContain("[counter-reset:pt]");
    expect(html.match(/\[counter-increment:pt\]/g)).toHaveLength(3);
    expect(html).toContain("before:content-[counter(pt,decimal-leading-zero)]");
    expect(html).toContain("[--d:70ms]");
    expect(html).toContain("[--d:140ms]");
    for (const point of fr.danse.points) {
      // Apostrophes are escaped; compare on an apostrophe-free prefix.
      expect(html).toContain(point.slice(0, 20));
    }
  });

  it("serves the two action photos with their #8 placements and dictionary alts", () => {
    expect(html).toContain('src="/media/action/couple-750.jpg"');
    expect(html).toContain('sizes="(min-width:1024px) 380px, 100vw"');
    expect(html).toContain(`alt="${fr.danse.imageAlts[0]}"`);
    expect(html).toContain('src="/media/action/floor-750.jpg"');
    expect(html).toContain('sizes="(min-width:1024px) 213px, 56vw"');
    expect(html).toContain(`alt="${fr.danse.imageAlts[1]}"`);
    // The overlapping second photo carries the prototype's 120 ms stagger.
    expect(html).toContain("[--d:120ms]");
  });

  it("renders the video island around the byte-identical MP4 and its poster", () => {
    expect(html).toContain('src="/media/video/gafieira.mp4"');
    expect(html).toContain('poster="/media/video/gafieira-poster.jpg"');
    expect(html).toContain('preload="none"');
    expect(html).toMatch(/playsinline/i);
    expect(html).toMatch(/controls/);
    expect(html).toContain('width="720"');
    expect(html).toContain('height="1280"');
  });

  it("labels the play overlay from the dictionary", () => {
    expect(html).toContain(`aria-label="${fr.danse.videoPlay}"`);
    expect(html).toContain("<button");
  });

  it("staggers nine reveal nodes, none of them seasonal", () => {
    // eyebrow, h2, lead, three points, two photos, the video island.
    expect(html.match(/data-reveal/g)).toHaveLength(9);
    expect(html).not.toContain("data-seasonal");
    expect(html).not.toContain("Cet été");
  });

  it("renders the English copy from the English dictionary", () => {
    const en = getDictionary("en");
    const english = renderToStaticMarkup(<Danse locale="en" />);
    expect(english).toContain(en.danse.eyebrow);
    expect(english).toContain("What is Samba de Gafieira?");
    expect(english).toContain(`aria-label="${en.danse.videoPlay}"`);
    expect(english).toContain(`alt="${en.danse.imageAlts[0]}"`);
  });
});
