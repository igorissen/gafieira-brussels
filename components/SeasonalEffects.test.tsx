import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SeasonalEffects } from "./SeasonalEffects";

/*
 * Render tests for the seasonal effects. The component's server snapshot is
 * "regular", so the server markup and the hydration render are empty — that
 * is what keeps the hydration contract (no mismatch) and fails closed for
 * no-JS visitors. Runtime behaviour (the overlay appearing on a theme day,
 * the opt-out stopping it, reduced motion) is covered by the Playwright
 * spec in tests/seasonal.spec.ts.
 */

describe("SeasonalEffects", () => {
  it("renders nothing on the server and on the first client render", () => {
    expect(renderToStaticMarkup(<SeasonalEffects />)).toBe("");
  });
});
