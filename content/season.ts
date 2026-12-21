import type { IsoDate, Season } from "./types";

/*
 * The seasonal switch (#6, #25) and the Brussels wall clock. One module owns
 * the summer window, the storage key and the Brussels date readings
 * (brusselsMMDD, brusselsToday); the inline pre-paint script (SeasonScript)
 * and every test import from here, so the window and the timezone are never
 * duplicated.
 *
 * The window is month/day only (MMDD as an integer, 701 = Jul 1), recurring
 * annually, computed in Europe/Brussels via Intl — never the visitor's local
 * clock. A visitor in New York at Jul 1 00:30 Brussels sees summer even
 * though their clock says June 30. Any Intl or storage failure fails closed
 * to "regular": the free offer is never shown outside the window.
 */

export const SUMMER_WINDOW = {
  /** Inclusive start, MMDD: July 1. */
  start: 701,
  /** Inclusive end, MMDD: August 31. */
  end: 831,
  timeZone: "Europe/Brussels",
} as const;

/** sessionStorage key for the per-tab, one-way opt-out (#6). */
export const SEASON_STORAGE_KEY = "gb.season";

/** The custom event the opt-out control dispatches to leave summer (#6). */
export const SEASON_OPTOUT_EVENT = "gb:season";

/**
 * The Brussels wall-clock date parts for an instant, via Intl with the
 * window's timeZone. Returns null on any Intl failure — callers fail closed.
 */
interface BrusselsDateParts {
  readonly year: number;
  /** 1-indexed month (1 = January), matching Intl. */
  readonly month: number;
  readonly day: number;
}

function brusselsDateParts(now: Date): BrusselsDateParts | null {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: SUMMER_WINDOW.timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).formatToParts(now);
    const year = parts.find((p) => p.type === "year")?.value;
    const month = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;
    if (!year || !month || !day) return null;
    return { year: Number(year), month: Number(month), day: Number(day) };
  } catch {
    return null;
  }
}

/**
 * The Brussels month/day as an MMDD integer (701..1231). Returns null on any
 * Intl failure — the caller fails closed to "regular".
 */
export function brusselsMMDD(now: Date): number | null {
  const parts = brusselsDateParts(now);
  return parts === null ? null : parts.month * 100 + parts.day;
}

/** The Brussels calendar date, read for the #dates current-month highlight. */
export interface BrusselsToday {
  readonly year: number;
  /** 0-indexed month (0 = January), matching `Date` and `CalendarMonth`. */
  readonly month: number;
  /** The Brussels day as `YYYY-MM-DD`. */
  readonly iso: IsoDate;
}

/**
 * The Brussels calendar date for an instant: the year, the 0-indexed month
 * and the ISO day. The #dates calendar reads this once on mount to highlight
 * the current month card and today's day cell — the static export cannot
 * know "today" at build time. Fail-closed: null on any Intl failure, and the
 * caller renders no highlight at all.
 */
export function brusselsToday(now: Date): BrusselsToday | null {
  const parts = brusselsDateParts(now);
  if (parts === null) return null;
  const month = String(parts.month).padStart(2, "0");
  const day = String(parts.day).padStart(2, "0");
  return {
    year: parts.year,
    month: parts.month - 1,
    iso: `${parts.year}-${month}-${day}` as IsoDate,
  };
}

/**
 * The season for an instant, given whether the visitor has opted out in
 * this tab. Opt-out wins inside the window; outside the window it is always
 * "regular". Fail-closed: an Intl error means "regular".
 */
export function seasonFor(now: Date, optedOut: boolean): Season {
  if (optedOut) return "regular";
  const mmdd = brusselsMMDD(now);
  if (mmdd === null) return "regular";
  return mmdd >= SUMMER_WINDOW.start && mmdd <= SUMMER_WINDOW.end
    ? "summer"
    : "regular";
}
