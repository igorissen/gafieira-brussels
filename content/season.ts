import type { Campaign, IsoDate, Season, Theme, ThemeName } from "./types";

/*
 * The seasonal switch (#6, #25) and the Brussels wall clock. One module owns
 * the discovery-campaign windows, the seasonal-theme windows, the storage key
 * and the Brussels date readings (brusselsMMDD, brusselsToday); the inline
 * pre-paint script (SeasonScript) and every test import from here, so the
 * windows and the timezone are never duplicated.
 *
 * The window is month/day only (MMDD as an integer, 701 = Jul 1), recurring
 * annually, computed in Europe/Brussels via Intl — never the visitor's local
 * clock. A visitor in New York at Jul 1 00:30 Brussels sees summer even
 * though their clock says June 30. Any Intl or storage failure fails closed
 * to "regular": the free offer is never shown outside the window.
 *
 * Summer is one discovery campaign (see GLOSSARY.md); CAMPAIGNS lists every
 * campaign, including one-off windows tied to a calendar year. THEME_WINDOWS
 * lists the seasonal themes (see GLOSSARY.md) — an axis independent of the
 * campaigns: both can be active on the same day.
 */

export const SUMMER_WINDOW = {
  /** Inclusive start, MMDD: July 1. */
  start: 701,
  /** Inclusive end, MMDD: August 31. */
  end: 831,
  timeZone: "Europe/Brussels",
} as const;

/**
 * One discovery campaign's window. A yearly window gives its bounds as MMDD
 * (701 = Jul 1); a one-off window as YYYYMMDD (20270107 = 7 Jan 2027). Both
 * bounds are inclusive, in Europe/Brussels days.
 */
export interface CampaignWindow {
  readonly campaign: Campaign;
  readonly start: number;
  readonly end: number;
  /** Where the header and hero buttons point during the campaign. */
  readonly ctaHref: "#contact" | "#dates";
}

/** A bound below this is MMDD (yearly); at or above it, YYYYMMDD (one-off). */
export const YEARLY_BOUND_LIMIT = 10000;

/**
 * Every discovery campaign, checked in order: the first window containing
 * today wins. The January 2027 discovery initiations at GC de Maalbeek are
 * on the calendar, so its buttons lead there; there is nothing to sign up
 * for.
 */
export const CAMPAIGNS: readonly CampaignWindow[] = [
  {
    campaign: "summer",
    start: SUMMER_WINDOW.start,
    end: SUMMER_WINDOW.end,
    ctaHref: "#contact",
  },
  {
    campaign: "january2027",
    start: 20261221,
    end: 20270107,
    ctaHref: "#dates",
  },
];

/**
 * One seasonal theme's window (see GLOSSARY.md). Yearly bounds as MMDD
 * (1201 = Dec 1), both inclusive, in Europe/Brussels days. A window whose
 * start exceeds its end wraps the year boundary: New Year runs from
 * Dec 31 (1231) to Jan 2 (102).
 */
export interface ThemeWindow {
  readonly theme: ThemeName;
  readonly start: number;
  readonly end: number;
}

/**
 * Every seasonal theme, checked in order: the first window containing
 * today wins. Christmas wears pine green and red with snowfall; New Year
 * wears navy and gold with fireworks. The days between the two windows
 * (Dec 26–30) and after (Jan 3 on) wear no theme, deliberately.
 */
export const THEME_WINDOWS: readonly ThemeWindow[] = [
  { theme: "christmas", start: 1201, end: 1225 },
  { theme: "newyear", start: 1231, end: 102 },
];

/** sessionStorage key for the per-tab, one-way campaign opt-out (#6). */
export const SEASON_STORAGE_KEY = "gb.season";

/**
 * sessionStorage key for the per-tab, one-way theme opt-out (#30). Each axis
 * keeps its own key: hiding the decorations leaves the campaign copy, and
 * leaving the campaign keeps the decorations.
 */
export const THEME_STORAGE_KEY = "gb.theme";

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
 * The Brussels date as a YYYYMMDD integer. Returns null on any Intl
 * failure — the caller fails closed to "regular".
 */
export function brusselsYMD(now: Date): number | null {
  const parts = brusselsDateParts(now);
  return parts === null
    ? null
    : parts.year * 10000 + parts.month * 100 + parts.day;
}

/**
 * Whether a day falls inside a window, both bounds inclusive. A window
 * whose start exceeds its end wraps the year boundary (New Year:
 * 1231–102), so the day may match either end.
 */
export function dayInWindow(start: number, end: number, day: number): boolean {
  return start <= end ? day >= start && day <= end : day >= start || day <= end;
}

/** The campaign window containing an instant, or null outside every one. */
export function campaignAt(now: Date): CampaignWindow | null {
  const ymd = brusselsYMD(now);
  if (ymd === null) return null;
  return (
    CAMPAIGNS.find((window) => {
      const day =
        window.start < YEARLY_BOUND_LIMIT ? ymd % YEARLY_BOUND_LIMIT : ymd;
      return dayInWindow(window.start, window.end, day);
    }) ?? null
  );
}

/**
 * The season for an instant, given whether the visitor has opted out in
 * this tab. Opt-out wins inside a campaign; outside every campaign it is
 * always "regular". Fail-closed: an Intl error means "regular".
 */
export function seasonFor(now: Date, optedOut: boolean): Season {
  if (optedOut) return "regular";
  return campaignAt(now)?.campaign ?? "regular";
}

/** The theme window containing an instant, or null outside every one. */
export function themeAt(now: Date): ThemeWindow | null {
  const mmdd = brusselsMMDD(now);
  if (mmdd === null) return null;
  return (
    THEME_WINDOWS.find((window) =>
      dayInWindow(window.start, window.end, mmdd),
    ) ?? null
  );
}

/**
 * The theme for an instant, given whether the visitor has opted out in
 * this tab. Opt-out wins inside a window; outside every window it is
 * always "regular". Fail-closed: an Intl error means "regular".
 */
export function themeFor(now: Date, optedOut: boolean): Theme {
  if (optedOut) return "regular";
  return themeAt(now)?.theme ?? "regular";
}
