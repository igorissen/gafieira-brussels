import { describe, expect, it } from "vitest";
import { CHANNELS } from "./channels";
import { DICTIONARIES } from "./dictionary";
import { CALENDAR_URL } from "./links";
import { PROGRAMME, SCHEDULE, discoveryDates } from "./schedule";
import {
  COURSE_INSTANCES,
  DISCOVERY_EVENTS,
  ORGANIZATION,
  brusselsOffset,
  PLACES,
  SITE_URL,
  placeIdOf,
} from "./seo";
import { VENUES } from "./venues";
import type { IsoDate, Locale, VenueId } from "./types";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_OF_DAY = /^([01]\d|2[0-3]):[0-5]\d$/;
const LOCALES: readonly Locale[] = ["fr", "en"];
const VENUE_IDS = Object.keys(VENUES).sort() as VenueId[];
const ALL_SESSIONS = [...SCHEDULE.maalbeek, ...SCHEDULE.sister];
const ALL_SLOTS = Object.values(PROGRAMME).flatMap((venue) => [
  ...venue.classDay,
  ...(venue.practiceDay ?? []),
  ...(venue.discoveryDay ?? []),
]);

const ALLOWED_HOSTS = new Set([
  "chat.whatsapp.com",
  "signal.group",
  "t.me",
  "www.google.com",
  "p176-caldav.icloud.com",
]);

function utcWeekday(date: IsoDate): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

function expectRealCalendarDay(value: string): void {
  const match = ISO_DATE.exec(value);
  expect(match, `${value} is not YYYY-MM-DD`).not.toBeNull();

  const [, year, month, day] = match!;
  const parsed = new Date(
    Date.UTC(Number(year), Number(month) - 1, Number(day)),
  );

  expect(parsed.getUTCFullYear(), value).toBe(Number(year));
  expect(parsed.getUTCMonth(), value).toBe(Number(month) - 1);
  expect(parsed.getUTCDate(), value).toBe(Number(day));
}

describe("venues", () => {
  it("keys each venue by its own id", () => {
    for (const [id, venue] of Object.entries(VENUES)) {
      expect(venue.id, id).toBe(id);
    }
  });

  it("records The Sister as the partner venue", () => {
    expect(VENUES.sister.partner).toBe(true);
    expect(VENUES.maalbeek.partner).toBe(false);
  });

  it("links every venue to Google Maps over https", () => {
    for (const venue of Object.values(VENUES)) {
      const url = new URL(venue.mapsUrl);

      expect(url.protocol).toBe("https:");
      expect(url.hostname).toBe("www.google.com");
      expect(url.pathname).toBe("/maps/search/");
    }
  });
});

describe("schedule", () => {
  it("lists sessions under exactly the known venues", () => {
    expect(Object.keys(SCHEDULE).sort()).toEqual(VENUE_IDS);
    expect(Object.keys(PROGRAMME).sort()).toEqual(VENUE_IDS);
  });

  it("uses real ISO calendar days", () => {
    for (const session of ALL_SESSIONS) {
      expect(session.date).toMatch(ISO_DATE);
      expectRealCalendarDay(session.date);
    }
  });

  it("keeps every date inside the September–June season", () => {
    const months = [9, 10, 11, 12, 1, 2, 3, 4, 5, 6];

    for (const session of ALL_SESSIONS) {
      const month = Number(session.date.slice(5, 7));
      expect(months, session.date).toContain(month);
    }
  });

  it("lists each date once, in chronological order", () => {
    for (const sessions of [SCHEDULE.maalbeek, SCHEDULE.sister]) {
      const dates = sessions.map((session) => session.date);

      expect(dates).toEqual([...dates].sort());
      expect(new Set(dates).size).toBe(dates.length);
    }
  });

  it("matches the weekdays the venues advertise", () => {
    // GC de Maalbeek: Mondays and Thursdays. The Sister: every Friday.
    for (const session of SCHEDULE.maalbeek) {
      expect([1, 4], session.date).toContain(utcWeekday(session.date));
    }

    for (const session of SCHEDULE.sister) {
      expect(utcWeekday(session.date), session.date).toBe(5);
    }
  });

  it("marks only 4 and 7 January 2027 as discovery days", () => {
    expect(discoveryDates("maalbeek")).toEqual(["2027-01-04", "2027-01-07"]);
    expect(discoveryDates("sister")).toEqual([]);
  });

  it("uses only known session kinds at The Sister", () => {
    for (const session of SCHEDULE.sister) {
      expect(["class", "practice"], session.date).toContain(session.kind);
    }
  });
});

describe("programme", () => {
  it("gives every venue a class day", () => {
    for (const venue of Object.values(PROGRAMME)) {
      expect(venue.classDay.length).toBeGreaterThan(0);
    }
  });

  it("gives The Sister a practice day, and only The Sister", () => {
    expect(PROGRAMME.sister.practiceDay?.length).toBeGreaterThan(0);
    expect(PROGRAMME.maalbeek.practiceDay).toBeUndefined();
  });

  it("uses HH:MM times that start before they end", () => {
    for (const slot of ALL_SLOTS) {
      expect(slot.start, slot.label).toMatch(TIME_OF_DAY);
      expect(slot.end, slot.label).toMatch(TIME_OF_DAY);
      expect(slot.start < slot.end, slot.label).toBe(true);
    }
  });

  it("labels every slot in both dictionaries", () => {
    for (const locale of LOCALES) {
      for (const slot of ALL_SLOTS) {
        expect(
          DICTIONARIES[locale].dates.legend[slot.label],
          `${locale}:${slot.label}`,
        ).toBeTruthy();
      }
    }
  });

  it("gives a discovery-day slot to every venue with discovery days", () => {
    for (const venue of VENUE_IDS) {
      if (discoveryDates(venue).length > 0) {
        expect(PROGRAMME[venue].discoveryDay?.length, venue).toBeGreaterThan(0);
      }
    }
  });

  it("runs Maalbeek's discovery evening from 19:30 to 21:30", () => {
    expect(PROGRAMME.maalbeek.discoveryDay).toEqual([
      { label: "decouverte", start: "19:30", end: "21:30" },
    ]);
  });

  it("supports every session kind the schedule uses", () => {
    for (const session of SCHEDULE.sister) {
      const day =
        session.kind === "practice"
          ? PROGRAMME.sister.practiceDay
          : PROGRAMME.sister.classDay;

      expect(day?.length, session.date).toBeGreaterThan(0);
    }
  });
});

describe("links", () => {
  it("keeps every https link on a vetted host", () => {
    const hrefs = [
      ...CHANNELS.map((channel) => channel.href),
      CALENDAR_URL,
      ...Object.values(VENUES).map((venue) => venue.mapsUrl),
    ].filter((href) => href.startsWith("https://"));

    for (const href of hrefs) {
      expect(ALLOWED_HOSTS.has(new URL(href).hostname), href).toBe(true);
    }
  });

  it("gives every channel a unique id and a non-empty label", () => {
    expect(new Set(CHANNELS.map((channel) => channel.id)).size).toBe(
      CHANNELS.length,
    );

    for (const channel of CHANNELS) {
      expect(channel.label.trim()).not.toBe("");
    }
  });

  it("matches each channel's href to its kind", () => {
    for (const channel of CHANNELS) {
      if (channel.external) {
        expect(channel.href, channel.id).toMatch(/^https:\/\//);
      } else {
        expect(channel.href, channel.id).toMatch(/^mailto:/);
      }
    }
  });

  it("downloads the calendar over https", () => {
    expect(CALENDAR_URL).toMatch(/^https:\/\//);
  });
});

describe("seo", () => {
  it("locks the course-instance dates to the decided table (#10)", () => {
    const byVenue = Object.fromEntries(
      COURSE_INSTANCES.map((instance) => [instance.venue, instance]),
    );

    expect(byVenue.maalbeek.startDate).toBe("2026-09-21");
    expect(byVenue.maalbeek.endDate).toBe("2027-06-24");
    expect(byVenue.sister.startDate).toBe("2026-09-11");
    // January–June is announced soon: no endDate may claim otherwise.
    expect(byVenue.sister.endDate).toBeUndefined();
  });

  it("derives course-instance dates from SCHEDULE", () => {
    for (const instance of COURSE_INSTANCES) {
      const sessions = SCHEDULE[instance.venue];
      expect(instance.startDate).toBe(sessions[0].date);
      if (instance.endDate !== undefined) {
        expect(instance.endDate).toBe(sessions[sessions.length - 1].date);
      }
    }
  });

  it("names every Place after its venue", () => {
    for (const place of PLACES) {
      expect(place.name, place.venue).toBe(VENUES[place.venue].name);
      expect(placeIdOf(place.venue)).toBe(place["@id"]);
    }
  });

  it("keeps the organization email on the email channel", () => {
    const email = CHANNELS.find((channel) => channel.id === "email");
    expect(email?.href).toBe(`mailto:${ORGANIZATION.email}`);
  });

  it("uses stable, site-absolute @ids", () => {
    for (const id of [
      ORGANIZATION["@id"],
      ...PLACES.map((place) => place["@id"]),
    ]) {
      expect(id).toMatch(/^https:\/\/gafieira\.brussels\/#/);
    }
  });

  it("labels the JSON-LD course in both dictionaries", () => {
    for (const locale of LOCALES) {
      const { meta } = DICTIONARIES[locale];
      expect(meta.courseName.trim(), locale).not.toBe("");
      expect(meta.courseDescription.trim(), locale).not.toBe("");
      expect(meta.areaServedName.trim(), locale).not.toBe("");
    }
  });

  it("publishes one free event per discovery day, in Brussels winter time", () => {
    expect(DISCOVERY_EVENTS).toEqual([
      {
        venue: "maalbeek",
        "@id": `${SITE_URL}#discovery-maalbeek-2027-01-04`,
        startDate: "2027-01-04T19:30:00+01:00",
        endDate: "2027-01-04T21:30:00+01:00",
        validFrom: "2027-01-04",
      },
      {
        venue: "maalbeek",
        "@id": `${SITE_URL}#discovery-maalbeek-2027-01-07`,
        startDate: "2027-01-07T19:30:00+01:00",
        endDate: "2027-01-07T21:30:00+01:00",
        validFrom: "2027-01-07",
      },
    ]);
  });

  it("reads the Brussels offset per day, across daylight saving", () => {
    expect(brusselsOffset("2027-01-04")).toBe("+01:00");
    expect(brusselsOffset("2027-07-15")).toBe("+02:00");
  });

  it("names the discovery event in both dictionaries", () => {
    for (const locale of LOCALES) {
      const { meta } = DICTIONARIES[locale];
      expect(meta.discoveryEventName, locale).toBeTruthy();
      expect(meta.discoveryEventDescription, locale).toBeTruthy();
    }
  });
});
