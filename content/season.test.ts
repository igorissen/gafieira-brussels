import { describe, expect, it } from "vitest";
import {
  brusselsMMDD,
  brusselsToday,
  seasonFor,
  SUMMER_WINDOW,
} from "./season";

/*
 * Unit tests for the seasonal window (#6, #25). The four boundary instants
 * are Brussels wall time; the New York case proves the window follows
 * Europe/Brussels, not the visitor's clock. The package.json test script
 * runs Vitest under both TZ=UTC and TZ=America/New_York — these tests must
 * pass identically in both, because seasonFor reads Brussels time via Intl,
 * never the process timezone.
 *
 * Boundary instants are constructed as UTC timestamps that correspond to
 * the stated Brussels wall time (Brussels is UTC+2 in summer):
 *   2027-06-30 23:59 Brussels = 2027-06-30T21:59:00Z
 *   2027-07-01 00:00 Brussels = 2027-06-30T22:00:00Z
 *   2027-08-31 23:59 Brussels = 2027-08-31T21:59:00Z
 *   2027-09-01 00:00 Brussels = 2027-08-31T22:00:00Z
 */

describe("brusselsMMDD", () => {
  it("computes the Brussels month/day regardless of the process timezone", () => {
    // 2027-07-15 12:00 Brussels = 2027-07-15T10:00:00Z
    expect(brusselsMMDD(new Date("2027-07-15T10:00:00Z"))).toBe(715);
  });

  it("returns null for an invalid date", () => {
    expect(brusselsMMDD(new Date(NaN))).toBeNull();
  });
});

describe("brusselsToday", () => {
  it("computes the Brussels calendar date regardless of the process timezone", () => {
    // 2027-07-15 12:00 Brussels = 2027-07-15T10:00:00Z
    expect(brusselsToday(new Date("2027-07-15T10:00:00Z"))).toEqual({
      year: 2027,
      month: 6,
      iso: "2027-07-15",
    });
  });

  it("follows Brussels across the year boundary, not the visitor's clock", () => {
    // 2027-01-01 00:30 Brussels = 2026-12-31T23:30:00Z — still Dec 31 18:30
    // in New York, but the Brussels date has already rolled over.
    expect(brusselsToday(new Date("2026-12-31T23:30:00Z"))).toEqual({
      year: 2027,
      month: 0,
      iso: "2027-01-01",
    });
  });

  it("returns null for an invalid date", () => {
    expect(brusselsToday(new Date(NaN))).toBeNull();
  });
});

describe("seasonFor — the four window boundaries (Brussels time)", () => {
  it("Jun 30 23:59 Brussels → regular", () => {
    expect(seasonFor(new Date("2027-06-30T21:59:00Z"), false)).toBe("regular");
  });

  it("Jul 1 00:00 Brussels → summer", () => {
    expect(seasonFor(new Date("2027-06-30T22:00:00Z"), false)).toBe("summer");
  });

  it("Aug 31 23:59 Brussels → summer", () => {
    expect(seasonFor(new Date("2027-08-31T21:59:00Z"), false)).toBe("summer");
  });

  it("Sep 1 00:00 Brussels → regular", () => {
    expect(seasonFor(new Date("2027-08-31T22:00:00Z"), false)).toBe("regular");
  });
});

describe("seasonFor — opt-out and fail-closed", () => {
  it("optedOut=true inside the window → regular", () => {
    expect(seasonFor(new Date("2027-07-15T10:00:00Z"), true)).toBe("regular");
  });

  it("optedOut=false outside the window → regular", () => {
    expect(seasonFor(new Date("2027-01-15T11:00:00Z"), false)).toBe("regular");
  });

  it("a winter date → regular", () => {
    // 2027-01-15 12:00 Brussels = 2027-01-15T11:00:00Z
    expect(seasonFor(new Date("2027-01-15T11:00:00Z"), false)).toBe("regular");
  });

  it("an invalid date fails closed to regular", () => {
    expect(seasonFor(new Date(NaN), false)).toBe("regular");
  });
});

describe("seasonFor — a New York visitor", () => {
  it("Jul 1 00:30 Brussels (Jun 30 18:30 New York) → summer", () => {
    // 2027-06-30T22:30:00Z = Jul 1 00:30 Brussels = Jun 30 18:30 New York
    expect(seasonFor(new Date("2027-06-30T22:30:00Z"), false)).toBe("summer");
  });

  it("Aug 31 23:30 Brussels (Aug 31 17:30 New York) → summer", () => {
    // 2027-08-31T21:30:00Z = Aug 31 23:30 Brussels = Aug 31 17:30 New York
    expect(seasonFor(new Date("2027-08-31T21:30:00Z"), false)).toBe("summer");
  });
});

describe("SUMMER_WINDOW", () => {
  it("spans July 1 through August 31 inclusive, Europe/Brussels", () => {
    expect(SUMMER_WINDOW.start).toBe(701);
    expect(SUMMER_WINDOW.end).toBe(831);
    expect(SUMMER_WINDOW.timeZone).toBe("Europe/Brussels");
  });
});
