import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getDictionary } from "../content/dictionary";
import { placeIdOf } from "../content/seo";
import { JsonLd } from "./JsonLd";

/* Render tests for the JSON-LD graph: the discovery-day events. */

interface GraphNode {
  readonly "@type": string;
  readonly [key: string]: unknown;
}

function graphOf(locale: "fr" | "en"): GraphNode[] {
  const html = renderToStaticMarkup(<JsonLd locale={locale} />);
  const match = /<script[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (!match) throw new Error("JsonLd did not render a <script>");
  return JSON.parse(match[1])["@graph"] as GraphNode[];
}

describe("JsonLd discovery events", () => {
  it("renders one free Event per discovery day at GC de Maalbeek", () => {
    const events = graphOf("en").filter((node) => node["@type"] === "Event");
    expect(events.map((event) => event.startDate)).toEqual([
      "2027-01-04T19:30:00+01:00",
      "2027-01-07T19:30:00+01:00",
    ]);
    for (const event of events) {
      expect(event.isAccessibleForFree).toBe(true);
      expect(event.location).toEqual({ "@id": placeIdOf("maalbeek") });
      expect(event.offers).toMatchObject({ price: 0, priceCurrency: "EUR" });
      expect(event.performer).toEqual({ "@type": "Person", name: "Ismaël" });
    }
    // Each event's Offer is valid from its own start date.
    expect(
      events.map((event) => (event.offers as { validFrom: string }).validFrom),
    ).toEqual(["2027-01-04", "2027-01-07"]);
  });

  it("names and describes the events in the page's language", () => {
    for (const locale of ["fr", "en"] as const) {
      const { meta } = getDictionary(locale);
      const event = graphOf(locale).find((node) => node["@type"] === "Event");
      expect(event?.name).toBe(meta.discoveryEventName);
      expect(event?.description).toBe(meta.discoveryEventDescription);
    }
  });

  it("offers the events on each locale's own page", () => {
    const fr = graphOf("fr").find((node) => node["@type"] === "Event");
    const en = graphOf("en").find((node) => node["@type"] === "Event");
    expect(fr?.offers).toMatchObject({ url: "https://gafieira.brussels/" });
    expect(en?.offers).toMatchObject({ url: "https://gafieira.brussels/en/" });
  });
});
