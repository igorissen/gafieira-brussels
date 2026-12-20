import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { image, type ImageKey } from "../lib/media";
import { ResponsiveImage } from "./ResponsiveImage";

describe("ResponsiveImage", () => {
  const html = renderToStaticMarkup(
    <ResponsiveImage
      image="action/floor"
      alt="Dancers on the floor"
      sizes="(min-width:1024px) 213px, 56vw"
    />,
  );

  it("renders a <picture> with AVIF, WebP then a JPEG <img> fallback", () => {
    expect(html).toContain("<picture>");
    // Attribute names are case-insensitive in HTML; React 19.3's server
    // renderer emits the JS prop casing (srcSet), older ones emit srcset.
    const avif = html.search(/type="image\/avif"/i);
    const webp = html.search(/type="image\/webp"/i);
    const img = html.search(/<img/);
    expect(avif).toBeGreaterThanOrEqual(0);
    expect(webp).toBeGreaterThan(avif);
    expect(img).toBeGreaterThan(webp);
  });

  it("emits srcset descriptors with the emitted (clamped) widths", () => {
    expect(html).toContain("/media/action/floor-1980.avif 1980w");
    expect(html).toContain("/media/action/floor-750.jpg 750w");
    // The 2048 ladder step clamps to the 1980px post-crop source width.
    expect(html).not.toContain("2048w");
  });

  it("uses the smallest JPEG as the <img src> fallback", () => {
    expect(html).toContain('src="/media/action/floor-750.jpg"');
  });

  it("carries intrinsic dimensions, alt, loading, decoding and the LQIP background", () => {
    expect(html).toContain('width="1980"');
    expect(html).toContain('height="2640"');
    expect(html).toContain('alt="Dancers on the floor"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('decoding="async"');
    expect(html).toContain("background-image:url(");
    expect(html).toContain("background-size:cover");
    expect(html).toContain('sizes="(min-width:1024px) 213px, 56vw"');
  });

  it("honours eager loading and fetchPriority", () => {
    const eager = renderToStaticMarkup(
      <ResponsiveImage
        image="hero/floor"
        alt="The room"
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
      />,
    );
    expect(eager).toContain('loading="eager"');
    expect(eager).toMatch(/fetchpriority="high"/i);
  });

  it("rejects unknown image keys at compile time", () => {
    // Checked by `npm run typecheck`: ImageKey is a literal union derived from
    // the committed manifest, so a typo must not compile. If the union ever
    // widens to `string`, the @ts-expect-error goes unused and tsc fails.
    // @ts-expect-error — ImageKey is a literal union from the manifest; a typo must not compile
    const typo: ImageKey = "hero/does-not-exist";
    expect(typo).toBe("hero/does-not-exist");
    expect(image("hero/floor").width).toBe(4032);
  });
});
