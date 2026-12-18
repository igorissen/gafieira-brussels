import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PriceLine } from "./PriceLine";

describe("PriceLine", () => {
  it("reproduces the prototype's French sentence", () => {
    expect(renderToStaticMarkup(<PriceLine locale="fr" />)).toBe(
      "<p>Tarif : <strong>10 €/h</strong> avec abonnement · <strong>12 €/h</strong> sans abonnement.</p>",
    );
  });

  it("reproduces the prototype's English sentence", () => {
    expect(renderToStaticMarkup(<PriceLine locale="en" />)).toBe(
      "<p>Price: <strong>€10/hour</strong> with a subscription · <strong>€12/hour</strong> without.</p>",
    );
  });
});
