import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CHANNELS } from "../content/channels";
import { getDictionary } from "../content/dictionary";
import { Contact } from "./Contact";

/*
 * Render tests for the #contact section (#24). React's server renderer
 * escapes apostrophes as &#x27; and & as &amp;, so copy assertions use
 * apostrophe-free substrings and URLs their escaped form. CSS-Module class
 * names are hashed by Vite (`_scrimContact_ab12cd`), so module classes are
 * asserted by their readable substring.
 */
describe("Contact", () => {
  const fr = getDictionary("fr");
  const html = renderToStaticMarkup(<Contact locale="fr" />);

  it("renders the #contact section on the navy background", () => {
    expect(html).toContain(
      '<section id="contact" class="relative overflow-hidden bg-navy py-section text-cream">',
    );
    expect(html).toContain("<h2");
    expect(html).toContain(fr.contact.title);
  });

  it("serves the hero/room backdrop lazy, 100vw, decorative", () => {
    expect(html).toContain('src="/media/hero/room-960.jpg"');
    expect(html).toContain('sizes="100vw"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('alt=""');
    // The contact scrim variant over the shared absolutely-filled pair.
    expect(html).toMatch(/scrimContact/);
    expect(html).toMatch(/aria-hidden="true"/);
  });

  it("carries the lead slot with the regular-season copy only", () => {
    expect(html).toContain('data-seasonal="contact.intro"');
    expect(html).toContain(fr.seasonal["contact.intro"].regular);
    // The summer copy stays in the dictionary, unrendered (#25 owns it);
    // asserted on an apostrophe-free substring (the full string escapes).
    expect(html).not.toContain("initiation découverte");
  });

  it("renders the four channels from the content model, in order", () => {
    const anchors = html.match(/<a\b/g) ?? [];
    expect(anchors).toHaveLength(4);
    let lastIndex = -1;
    for (const channel of CHANNELS) {
      const index = html.indexOf(channel.label);
      expect(index).toBeGreaterThan(lastIndex);
      lastIndex = index;
      expect(html).toContain(`href="${channel.href}"`);
    }
    // The three external channels open outbound and noopener; the email
    // is a plain mailto: with neither.
    expect(html.match(/target="_blank"/g)).toHaveLength(3);
    expect(html.match(/rel="noopener"/g)).toHaveLength(3);
    expect(html).toContain('href="mailto:info@gafieira.brussels"');
  });

  it("renders each channel's decorative icon beside its visible label", () => {
    // Four inline SVGs, all aria-hidden: the accessible name is the label.
    expect(html.match(/<svg/g)).toHaveLength(4);
    expect(html.match(/<svg[^>]*aria-hidden="true"/g)).toHaveLength(4);
  });

  it("uses the prototype's grid: single column, 5fr/6fr at 820px", () => {
    expect(html).toContain(
      "grid items-start gap-[2rem] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-[3.5rem]",
    );
    expect(html).toMatch(/grid gap-\[0\.9rem\]/);
    // The channel-button colour inheritance hook (MediaBackdrop.module.css).
    expect(html).toMatch(/channelButtons/);
  });

  it("staggers three reveal nodes: 0 on the h2, 70 ms lead, 140 ms actions", () => {
    expect(html.match(/data-reveal/g)).toHaveLength(3);
    expect(html.match(/\[--d:70ms\]/g)).toHaveLength(1);
    expect(html.match(/\[--d:140ms\]/g)).toHaveLength(1);
  });

  it("renders the English copy from the English dictionary", () => {
    const en = getDictionary("en");
    const english = renderToStaticMarkup(<Contact locale="en" />);
    expect(english).toContain(en.contact.title);
    expect(english).toContain(en.seasonal["contact.intro"].regular);
    expect(english).not.toContain("discovery initiation");
    // Channel labels and hrefs are proper nouns, identical in both locales.
    for (const channel of CHANNELS) {
      expect(english).toContain(channel.label);
      expect(english).toContain(`href="${channel.href}"`);
    }
  });
});
