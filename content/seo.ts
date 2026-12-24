import { PROGRAMME, SCHEDULE, discoveryDates } from "./schedule";
import { SUMMER_WINDOW } from "./season";
import type { IsoDate, TimeOfDay, VenueId } from "./types";

/**
 * The locale-independent facts of the JSON-LD graph (#10 §5). Locale-varying
 * strings (Course name/description, inLanguage, areaServed) come from the
 * dictionary; everything here is identical in both locales and carries stable
 * `@id`s shared across locales.
 */

export const SITE_URL = "https://gafieira.brussels/";

export const ORGANIZATION = {
  "@id": `${SITE_URL}#organization`,
  name: "Gafieira Brussels",
  url: SITE_URL,
  email: "info@gafieira.brussels",
  image: `${SITE_URL}media/og/og-default.jpg`,
} as const;

export interface Place {
  readonly venue: VenueId;
  readonly "@id": string;
  readonly name: string;
  readonly address: {
    readonly streetAddress: string;
    readonly postalCode: string;
    readonly addressLocality: string;
    readonly addressCountry: "BE";
  };
}

/**
 * Official postal localities, never translated (#10): Etterbeek and
 * Bruxelles. The display strings in the dictionaries stay separate copy.
 */
export const PLACES: readonly Place[] = [
  {
    venue: "maalbeek",
    "@id": `${SITE_URL}#venue-maalbeek`,
    name: "GC de Maalbeek",
    address: {
      streetAddress: "Rue Général Leman 118",
      postalCode: "1040",
      addressLocality: "Etterbeek",
      addressCountry: "BE",
    },
  },
  {
    venue: "sister",
    "@id": `${SITE_URL}#venue-sister`,
    name: "The Sister Brussels Café",
    address: {
      streetAddress: "Rue Chair et Pain 3",
      postalCode: "1000",
      addressLocality: "Bruxelles",
      addressCountry: "BE",
    },
  },
];

export interface CourseInstance {
  readonly venue: VenueId;
  readonly name: string;
  readonly startDate: IsoDate;
  /** Absent when the venue's published dates do not cover the whole season. */
  readonly endDate?: IsoDate;
}

function firstDate(venue: VenueId): IsoDate {
  return SCHEDULE[venue][0].date;
}

function lastDate(venue: VenueId): IsoDate {
  const sessions = SCHEDULE[venue];
  return sessions[sessions.length - 1].date;
}

/**
 * One `Course` with two `CourseInstance`s (#10): the levels share one
 * discipline and schedule, so separate Courses would imply separate
 * enrollments. Rates are deliberately absent from the structured data —
 * they are quoted on request, not published (see
 * docs/adr/0001-rates-quoted-on-request.md). Dates derive from SCHEDULE —
 * the single source — with one editorial exception: The Sister publishes
 * January–June "soon", so her instance carries no `endDate` rather than
 * claiming the season ends in December. The integrity test locks the
 * derived values to #10's table.
 */
export const COURSE_INSTANCES: readonly CourseInstance[] = [
  {
    venue: "maalbeek",
    name: "GC de Maalbeek — Samba de Gafieira",
    startDate: firstDate("maalbeek"),
    endDate: lastDate("maalbeek"),
  },
  {
    venue: "sister",
    name: "The Sister Brussels Café — Samba de Gafieira",
    startDate: firstDate("sister"),
  },
];

export interface DiscoveryEvent {
  readonly venue: VenueId;
  readonly "@id": string;
  /** ISO 8601 with the Brussels UTC offset of that day. */
  readonly startDate: string;
  readonly endDate: string;
  /** The Offer's `validFrom`: the event's own start date, date-only. */
  readonly validFrom: IsoDate;
}

/**
 * The Brussels UTC offset ("+01:00" / "+02:00") on a day. Read at noon UTC:
 * the daylight-saving switch happens at night, so an evening session shares
 * noon's offset.
 */
export function brusselsOffset(date: IsoDate): string {
  const name = new Intl.DateTimeFormat("en-US", {
    timeZone: SUMMER_WINDOW.timeZone,
    timeZoneName: "longOffset",
  })
    .formatToParts(new Date(`${date}T12:00:00Z`))
    .find((part) => part.type === "timeZoneName")?.value;
  const offset = name?.replace("GMT", "");
  if (!offset || !/^[+-]\d{2}:\d{2}$/.test(offset)) {
    throw new Error(`No Brussels offset for ${date}`);
  }
  return offset;
}

function brusselsDateTime(date: IsoDate, time: TimeOfDay): string {
  return `${date}T${time}:00${brusselsOffset(date)}`;
}

/**
 * One free `Event` per discovery day, derived from SCHEDULE and the venue's
 * discovery-day slots — the calendar's own source, so the two cannot
 * disagree. The free `Offer` states a price of 0, not a rate (ADR 0001
 * covers rates), and a `validFrom` of the event's own date — Google Search
 * Console warns when an Event's `Offer` lacks `validFrom`.
 */
export const DISCOVERY_EVENTS: readonly DiscoveryEvent[] = (
  Object.keys(SCHEDULE) as VenueId[]
).flatMap((venue) => {
  const slots = PROGRAMME[venue].discoveryDay;
  if (slots === undefined || slots.length === 0) return [];
  const start = slots[0].start;
  const end = slots[slots.length - 1].end;
  return discoveryDates(venue).map((date) => ({
    venue,
    "@id": `${SITE_URL}#discovery-${venue}-${date}`,
    startDate: brusselsDateTime(date, start),
    endDate: brusselsDateTime(date, end),
    validFrom: date,
  }));
});

/** The `#venue-*` @id of a venue's Place, for CourseInstance.location. */
export function placeIdOf(venue: VenueId): string {
  const place = PLACES.find((p) => p.venue === venue);
  if (!place) throw new Error(`No Place for venue ${venue}`);
  return place["@id"];
}
