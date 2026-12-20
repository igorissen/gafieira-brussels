import type { IsoDate } from "../content/types";

/** One cell in the month grid: a day number or a leading blank. */
export interface CalendarCell {
  readonly dayOfMonth: number | null;
  readonly date: IsoDate | null;
}

/** One month card: its label parts and the Monday-first day cells. */
export interface CalendarMonth {
  readonly year: number;
  /** 0-indexed month (0 = January), matching `Date`'s convention. */
  readonly month: number;
  readonly cells: readonly CalendarCell[];
}

/** `YYYY-MM-DD` from parts, zero-padded. Lexicographically sortable. */
export function toIsoDate(year: number, month: number, day: number): IsoDate {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}` as IsoDate;
}

/**
 * The cells of one month, Monday-first: leading blanks so the 1st falls on
 * its weekday column, then one cell per day. Blanks carry `null` for both
 * `dayOfMonth` and `date`.
 *
 * The prototype computes the lead as `(new Date(year, month, 1).getDay() + 6) % 7`
 * — `getDay()` is 0 for Sunday, so +6 mod 7 shifts Sunday to the last column.
 * We avoid `Date` entirely: a pure arithmetic anchor (1970-01-01 was a
 * Thursday) keeps the function timezone-free and deterministic.
 */
export function getMonthCells(year: number, month: number): CalendarCell[] {
  // Days since the Unix epoch for the first of the month, using the
  // proleptic Gregorian calendar. 1970-01-01 (epoch day 0) was a Thursday.
  const daysSinceEpoch = daysFromCivil(year, month + 1, 1);
  // 1970-01-01 = Thursday = day 4 (Monday=0). Shift so Monday is column 0.
  const lead = ((((daysSinceEpoch % 7) + 7) % 7) + 3) % 7;
  const numDays = getDaysInMonth(year, month + 1);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < lead; i++) {
    cells.push({ dayOfMonth: null, date: null });
  }
  for (let d = 1; d <= numDays; d++) {
    cells.push({ dayOfMonth: d, date: toIsoDate(year, month, d) });
  }
  return cells;
}

/**
 * Every month from the first to the last session date, inclusive. The
 * prototype renders the full season as one scrollable stack of month cards;
 * this returns them in order for the Calendar island to map over.
 */
export function getSeasonMonths(
  dates: readonly IsoDate[],
): readonly CalendarMonth[] {
  if (dates.length === 0) return [];
  const sorted = [...dates].sort();
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const [startYear, startMonth] = parseIsoDate(first);
  const [endYear, endMonth] = parseIsoDate(last);

  const months: CalendarMonth[] = [];
  let y = startYear;
  let m = startMonth - 1; // parseIsoDate returns 1-indexed; CalendarMonth is 0-indexed
  const endY = endYear;
  const endM = endMonth - 1;

  while (y < endY || (y === endY && m <= endM)) {
    months.push({ year: y, month: m, cells: getMonthCells(y, m) });
    m++;
    if (m > 11) {
      m = 0;
      y++;
    }
  }
  return months;
}

/** Split `YYYY-MM-DD` into `[year, month (1-indexed), day]`. */
function parseIsoDate(iso: IsoDate): [number, number, number] {
  const [y, m, d] = iso.split("-").map(Number);
  return [y, m, d];
}

/**
 * Days from the civil epoch (1970-01-01), proleptic Gregorian calendar.
 * Howard Hinnant's `days_from_civil`, public domain.
 * <https://howardhinnant.github.io/date_algorithms.html>
 */
function daysFromCivil(y: number, m: number, d: number): number {
  const yy = m <= 2 ? y - 1 : y;
  const era = Math.floor(yy / 400);
  const yoe = yy - era * 400;
  const mp = (((m + 9) % 12) + 12) % 12;
  const doy = Math.floor((153 * mp + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

/** Number of days in a month, proleptic Gregorian calendar. */
function getDaysInMonth(year: number, month: number): number {
  // month is 1-indexed here.
  if (month === 2) {
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return leap ? 29 : 28;
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}
