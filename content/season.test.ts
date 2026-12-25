import { describe, expect, it } from "vitest";
import {
  brusselsMMDD,
  brusselsToday,
  brusselsYMD,
  campaignAt,
  CAMPAIGNS,
  seasonFor,
  SUMMER_WINDOW,
  themeAt,
  themeFor,
  THEME_WINDOWS,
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

describe("seasonFor — the January 2027 discovery campaign (Brussels time)", () => {
  // Brussels is UTC+1 in winter.
  it("Dec 20 23:59 Brussels → regular", () => {
    expect(seasonFor(new Date("2026-12-20T22:59:00Z"), false)).toBe("regular");
  });

  it("Dec 21 00:00 Brussels → january2027", () => {
    expect(seasonFor(new Date("2026-12-20T23:00:00Z"), false)).toBe(
      "january2027",
    );
  });

  it("across the year boundary → january2027", () => {
    expect(seasonFor(new Date("2027-01-01T12:00:00Z"), false)).toBe(
      "january2027",
    );
  });

  it("Jan 7 23:59 Brussels → january2027", () => {
    expect(seasonFor(new Date("2027-01-07T22:59:00Z"), false)).toBe(
      "january2027",
    );
  });

  it("Jan 8 00:00 Brussels → regular", () => {
    expect(seasonFor(new Date("2027-01-07T23:00:00Z"), false)).toBe("regular");
  });

  it("Jan 7 00:30 Brussels (Jan 6 18:30 New York) → january2027", () => {
    expect(seasonFor(new Date("2027-01-06T23:30:00Z"), false)).toBe(
      "january2027",
    );
  });

  it("a one-off window does not recur the next year", () => {
    expect(seasonFor(new Date("2027-12-25T12:00:00Z"), false)).toBe("regular");
  });

  it("optedOut=true inside the window → regular", () => {
    expect(seasonFor(new Date("2027-01-04T12:00:00Z"), true)).toBe("regular");
  });
});

describe("CAMPAIGNS", () => {
  it("points January's buttons at the dates calendar, summer's at contact", () => {
    expect(campaignAt(new Date("2027-01-04T12:00:00Z"))?.ctaHref).toBe(
      "#dates",
    );
    expect(campaignAt(new Date("2027-07-15T12:00:00Z"))?.ctaHref).toBe(
      "#contact",
    );
  });

  it("never overlaps two windows", () => {
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2029, 0, 1); t += 864e5) {
      const ymd = brusselsYMD(new Date(t));
      const matches = CAMPAIGNS.filter((w) => {
        const day = w.start < 10000 ? (ymd ?? 0) % 10000 : ymd;
        return day !== null && day >= w.start && day <= w.end;
      });
      expect(matches.length, String(ymd)).toBeLessThanOrEqual(1);
    }
  });

  it("returns null for an invalid date", () => {
    expect(campaignAt(new Date(NaN))).toBeNull();
  });
});

describe("themeFor — the Christmas window (Brussels time)", () => {
  // Brussels is UTC+1 in winter.
  it("Nov 30 23:59 Brussels → regular", () => {
    expect(themeFor(new Date("2027-11-30T22:59:00Z"), false)).toBe("regular");
  });

  it("Dec 1 00:00 Brussels → christmas", () => {
    expect(themeFor(new Date("2027-11-30T23:00:00Z"), false)).toBe("christmas");
  });

  it("Dec 25 23:59 Brussels → christmas", () => {
    expect(themeFor(new Date("2027-12-25T22:59:00Z"), false)).toBe("christmas");
  });

  it("Dec 26 00:00 Brussels → regular (the gap is deliberate)", () => {
    expect(themeFor(new Date("2027-12-25T23:00:00Z"), false)).toBe("regular");
  });

  it("optedOut=true inside the window → regular", () => {
    expect(themeFor(new Date("2027-12-15T11:00:00Z"), true)).toBe("regular");
  });

  it("a New York visitor at Dec 1 00:30 Brussels → christmas", () => {
    // 2027-11-30T23:30:00Z = Dec 1 00:30 Brussels = Nov 30 18:30 New York
    expect(themeFor(new Date("2027-11-30T23:30:00Z"), false)).toBe("christmas");
  });
});

describe("themeFor — the New Year window wraps the year boundary", () => {
  it("Dec 30 12:00 Brussels → regular (still the gap)", () => {
    expect(themeFor(new Date("2027-12-30T11:00:00Z"), false)).toBe("regular");
  });

  it("Dec 31 00:00 Brussels → newyear", () => {
    expect(themeFor(new Date("2027-12-30T23:00:00Z"), false)).toBe("newyear");
  });

  it("Jan 1 12:00 Brussels → newyear", () => {
    expect(themeFor(new Date("2028-01-01T11:00:00Z"), false)).toBe("newyear");
  });

  it("Jan 2 23:59 Brussels → newyear", () => {
    expect(themeFor(new Date("2028-01-02T22:59:00Z"), false)).toBe("newyear");
  });

  it("Jan 3 00:00 Brussels → regular", () => {
    expect(themeFor(new Date("2028-01-02T23:00:00Z"), false)).toBe("regular");
  });

  it("an invalid date fails closed to regular", () => {
    expect(themeFor(new Date(NaN), false)).toBe("regular");
  });

  it("themeAt returns null for an invalid date", () => {
    expect(themeAt(new Date(NaN))).toBeNull();
  });
});

describe("themes and campaigns are independent axes", () => {
  it("Dec 22 2026: january2027 campaign and christmas theme together", () => {
    // 2026-12-22 12:00 Brussels = 2026-12-22T11:00:00Z
    const now = new Date("2026-12-22T11:00:00Z");
    expect(seasonFor(now, false)).toBe("january2027");
    expect(themeFor(now, false)).toBe("christmas");
  });

  it("Dec 15 2026: christmas theme with no campaign", () => {
    const now = new Date("2026-12-15T11:00:00Z");
    expect(seasonFor(now, false)).toBe("regular");
    expect(themeFor(now, false)).toBe("christmas");
  });

  it("Jul 15 2027: summer campaign with no theme", () => {
    const now = new Date("2027-07-15T10:00:00Z");
    expect(seasonFor(now, false)).toBe("summer");
    expect(themeFor(now, false)).toBe("regular");
  });
});

describe("THEME_WINDOWS", () => {
  it("never overlaps two windows", () => {
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2029, 0, 1); t += 864e5) {
      const mmdd = brusselsMMDD(new Date(t));
      const matches = THEME_WINDOWS.filter((w) =>
        w.start <= w.end
          ? (mmdd ?? 0) >= w.start && (mmdd ?? 0) <= w.end
          : (mmdd ?? 0) >= w.start || (mmdd ?? 0) <= w.end,
      );
      expect(matches.length, String(mmdd)).toBeLessThanOrEqual(1);
    }
  });
});
