import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/*
 * Contrast gate for every palette in globals.css: the regular @theme tokens
 * and each html[data-theme] override (#30). axe (tests/a11y.spec.ts) only
 * sees the default state of each element, so the primary button's hover and
 * active fills — ink text on accent-strong / accent-deep — are checked here,
 * by computation, along with the default fill and the small accent text.
 */

type Oklch = readonly [number, number, number];
type Palette = Record<string, Oklch>;

const CSS = readFileSync(join(__dirname, "globals.css"), "utf8");
const AA = 4.5;

/** The `--color-*: oklch(L C h)` declarations in a block of CSS. */
function readTokens(block: string): Palette {
  const tokens: Palette = {};
  const pattern =
    /--color-([a-z-]+):\s*oklch\(\s*([\d.]+)\s+([\d.]+)\s+(-?[\d.]+)\s*\)/g;
  for (const [, name, l, c, h] of block.matchAll(pattern)) {
    tokens[name] = [Number(l), Number(c), Number(h)];
  }
  return tokens;
}

/** The body of the CSS block opened by `selector {`. */
function blockAfter(selector: string): string {
  const start = CSS.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`no ${selector} block in globals.css`);
  return CSS.slice(start, CSS.indexOf("}", start));
}

/** OKLCH → linear sRGB, clamped to the gamut (Björn Ottosson's matrices). */
function toLinearSrgb([l, c, h]: Oklch): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const lms = [
    (l + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    (l - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    (l - 0.0894841775 * a - 1.291485548 * b) ** 3,
  ];
  const rgb: [number, number, number] = [
    4.0767416621 * lms[0] - 3.3077115913 * lms[1] + 0.2309699292 * lms[2],
    -1.2684380046 * lms[0] + 2.6097574011 * lms[1] - 0.3413193965 * lms[2],
    -0.0041960863 * lms[0] - 0.7034186147 * lms[1] + 1.707614701 * lms[2],
  ];
  return rgb.map((x) => Math.min(1, Math.max(0, x))) as [
    number,
    number,
    number,
  ];
}

/** WCAG 2 contrast ratio between two colours. */
function contrast(x: Oklch, y: Oklch): number {
  const luminance = (color: Oklch) => {
    const [r, g, b] = toLinearSrgb(color);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}

const regular = readTokens(blockAfter("@theme static"));
const palettes: Record<string, Palette> = {
  regular,
  christmas: {
    ...regular,
    ...readTokens(blockAfter('html[data-theme="christmas"]')),
  },
  newyear: {
    ...regular,
    ...readTokens(blockAfter('html[data-theme="newyear"]')),
  },
};

describe.each(Object.entries(palettes))("%s palette", (_, palette) => {
  it.each(["accent", "accent-strong", "accent-deep"])(
    "button label (ink) on %s clears AA",
    (fill) => {
      expect(contrast(palette.ink, palette[fill])).toBeGreaterThanOrEqual(AA);
    },
  );

  it.each(["canvas", "surface"])("accent-text on %s clears AA", (bg) => {
    expect(
      contrast(palette["accent-text"], palette[bg]),
    ).toBeGreaterThanOrEqual(AA);
  });

  it.each(["canvas", "surface"])("body text (ink) on %s clears AA", (bg) => {
    expect(contrast(palette.ink, palette[bg])).toBeGreaterThanOrEqual(AA);
  });
});
