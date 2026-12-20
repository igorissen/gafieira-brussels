import { describe, expect, it } from "vitest";
import { getMonthCells, getSeasonMonths, toIsoDate } from "./calendar";

/*
 * Unit tests for the month-grid generation (#23). The prototype computes
 * the grid with `new Date(year, month, 1).getDay()` — local-timezone
 * dependent. The port is pure arithmetic (Howard Hinnant's civil-calendar
 * algorithms), so these tests pin the behaviour without a timezone.
 *
 * Run under both TZ=UTC and TZ=America/New_York (the package.json test
 * script); the function must not care.
 */

describe("toIsoDate", () => {
  it("zero-pads month and day", () => {
    expect(toIsoDate(2026, 0, 5)).toBe("2026-01-05");
    expect(toIsoDate(2026, 11, 25)).toBe("2026-12-25");
  });
});

describe("getMonthCells", () => {
  it("places the 1st on the correct Monday-first weekday column", () => {
    // 2026-09-01 was a Tuesday. Monday-first: Tuesday is column 1,
    // so exactly one leading blank.
    const cells = getMonthCells(2026, 8); // September (0-indexed)
    expect(cells[0]).toEqual({ dayOfMonth: null, date: null });
    expect(cells[1]).toEqual({ dayOfMonth: 1, date: "2026-09-01" });
  });

  it("places the 1st on Monday with zero leading blanks", () => {
    // 2026-06-01 was a Monday.
    const cells = getMonthCells(2026, 5); // June
    expect(cells[0]).toEqual({ dayOfMonth: 1, date: "2026-06-01" });
  });

  it("places the 1st on Sunday with six leading blanks", () => {
    // 2026-11-01 was a Sunday. Monday-first: Sunday is the last column.
    const cells = getMonthCells(2026, 10); // November
    for (let i = 0; i < 6; i++) {
      expect(cells[i]).toEqual({ dayOfMonth: null, date: null });
    }
    expect(cells[6]).toEqual({ dayOfMonth: 1, date: "2026-11-01" });
  });

  it("handles leap February (2028-02 has 29 days)", () => {
    const cells = getMonthCells(2028, 1); // February 2028
    const days = cells.filter((c) => c.dayOfMonth !== null);
    expect(days).toHaveLength(29);
    expect(days[28]).toEqual({ dayOfMonth: 29, date: "2028-02-29" });
  });

  it("handles non-leap February (2027-02 has 28 days)", () => {
    const cells = getMonthCells(2027, 1); // February 2027
    const days = cells.filter((c) => c.dayOfMonth !== null);
    expect(days).toHaveLength(28);
  });

  it("handles century non-leap year (2100-02 has 28 days)", () => {
    const cells = getMonthCells(2100, 1);
    const days = cells.filter((c) => c.dayOfMonth !== null);
    expect(days).toHaveLength(28);
  });

  it("handles century leap year (2000-02 has 29 days)", () => {
    const cells = getMonthCells(2000, 1);
    const days = cells.filter((c) => c.dayOfMonth !== null);
    expect(days).toHaveLength(29);
  });

  it("covers a 31-day month boundary (December → January)", () => {
    const dec = getMonthCells(2026, 11);
    const decDays = dec.filter((c) => c.dayOfMonth !== null);
    expect(decDays).toHaveLength(31);
    expect(decDays[30].date).toBe("2026-12-31");

    const jan = getMonthCells(2027, 0);
    const janDays = jan.filter((c) => c.dayOfMonth !== null);
    expect(janDays).toHaveLength(31);
    expect(janDays[0].date).toBe("2027-01-01");
  });

  it("covers a 30-day month boundary (April → May)", () => {
    const apr = getMonthCells(2027, 3);
    const aprDays = apr.filter((c) => c.dayOfMonth !== null);
    expect(aprDays).toHaveLength(30);
    expect(aprDays[29].date).toBe("2027-04-30");
  });
});

describe("getSeasonMonths", () => {
  it("returns an empty array for an empty schedule", () => {
    expect(getSeasonMonths([])).toEqual([]);
  });

  it("covers a single month when all dates share one", () => {
    const months = getSeasonMonths(["2026-09-21", "2026-09-24"]);
    expect(months).toHaveLength(1);
    expect(months[0].year).toBe(2026);
    expect(months[0].month).toBe(8); // September, 0-indexed
  });

  it("spans a two-year season (Sep 2026 → Jun 2027, the maalbeek schedule)", () => {
    // The full maalbeek SCHEDULE from content/schedule.ts.
    const dates = [
      "2026-09-21",
      "2026-09-24",
      "2026-10-05",
      "2026-10-08",
      "2026-10-19",
      "2026-10-22",
      "2026-11-09",
      "2026-11-12",
      "2026-11-23",
      "2026-11-26",
      "2026-12-07",
      "2026-12-10",
      "2027-01-04",
      "2027-01-07",
      "2027-01-18",
      "2027-01-21",
      "2027-02-01",
      "2027-02-04",
      "2027-02-15",
      "2027-02-18",
      "2027-03-01",
      "2027-03-04",
      "2027-03-15",
      "2027-03-18",
      "2027-04-12",
      "2027-04-15",
      "2027-04-26",
      "2027-04-29",
      "2027-05-10",
      "2027-05-13",
      "2027-05-24",
      "2027-05-27",
      "2027-06-07",
      "2027-06-10",
      "2027-06-21",
      "2027-06-24",
    ] as const;
    const months = getSeasonMonths(dates);
    // Sep, Oct, Nov, Dec 2026 + Jan, Feb, Mar, Apr, May, Jun 2027 = 10 months.
    expect(months).toHaveLength(10);
    expect(months[0].year).toBe(2026);
    expect(months[0].month).toBe(8);
    expect(months[9].year).toBe(2027);
    expect(months[9].month).toBe(5); // June
  });

  it("spans the sister partial season (Sep 2026 → Dec 2026)", () => {
    const dates = [
      "2026-09-11",
      "2026-09-18",
      "2026-10-02",
      "2026-10-09",
      "2026-10-16",
      "2026-10-23",
      "2026-10-30",
      "2026-11-06",
      "2026-11-20",
      "2026-11-27",
      "2026-12-04",
      "2026-12-11",
      "2026-12-18",
    ] as const;
    const months = getSeasonMonths(dates);
    expect(months).toHaveLength(4); // Sep, Oct, Nov, Dec
    expect(months[0].month).toBe(8);
    expect(months[3].month).toBe(11);
  });

  it("handles a season crossing only a year boundary (Dec → Jan)", () => {
    const months = getSeasonMonths(["2026-12-07", "2027-01-04"]);
    expect(months).toHaveLength(2);
    expect(months[0].year).toBe(2026);
    expect(months[0].month).toBe(11);
    expect(months[1].year).toBe(2027);
    expect(months[1].month).toBe(0);
  });

  it("sorts unsorted input before computing the range", () => {
    const months = getSeasonMonths(["2027-01-04", "2026-12-07"]);
    expect(months).toHaveLength(2);
    expect(months[0].year).toBe(2026);
    expect(months[1].year).toBe(2027);
  });
});
