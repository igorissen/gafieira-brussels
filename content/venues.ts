import type { VenueId } from "./types";

export interface Venue {
  id: VenueId;
  /** Proper noun; identical in both locales. */
  name: string;
  /** Programmes the classes as part of its own offer. Modelled, never rendered. */
  partner: boolean;
  /** Stored, not derived: one URL serves both locales. */
  mapsUrl: string;
}

export const VENUES: Record<VenueId, Venue> = {
  maalbeek: {
    id: "maalbeek",
    name: "GC de Maalbeek",
    partner: false,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Rue%20G%C3%A9n%C3%A9ral%20Leman%20118%2C%201040%20Etterbeek",
  },
  sister: {
    id: "sister",
    name: "The Sister Brussels Café",
    partner: true,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Rue%20Chair%20et%20Pain%203%2C%201000%20Brussels",
  },
};
