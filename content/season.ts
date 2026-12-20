import type { Season } from "./types";

/*
 * The seasonal switch (#6, #25). One module owns the summer window and the
 * storage key; the inline pre-paint script (SeasonScript) and every test
 * import from here, so the window is never duplicated.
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
 * The Brussels month/day as an MMDD integer (701..1231), via Intl with the
 * window's timeZone. Returns null on any Intl failure — the caller fails
 * closed to "regular".
 */
export function brusselsMMDD(now: Date): number | null {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: SUMMER_WINDOW.timeZone,
      month: "numeric",
      day: "numeric",
    }).formatToParts(now);
    const month = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;
    if (!month || !day) return null;
    return Number(month) * 100 + Number(day);
  } catch {
    return null;
  }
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
