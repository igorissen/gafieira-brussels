"use client";

import { useEffect, useState } from "react";
import {
  PROGRAMME,
  SCHEDULE,
  discoveryDates,
  kindOf,
} from "../content/schedule";
import type { Programme } from "../content/schedule";
import { brusselsToday } from "../content/season";
import type { BrusselsToday } from "../content/season";
import type {
  DatesCopy,
  IsoDate,
  SessionKind,
  VenueId,
} from "../content/types";
import { getSeasonMonths } from "../lib/calendar";
import type { CalendarMonth } from "../lib/calendar";
import styles from "./Calendar.module.css";

/** The localStorage key the prototype uses to persist the venue choice. */
const VENUE_STORAGE_KEY = "gb.venue";

/** The prototype's default venue when nothing is stored. */
const DEFAULT_VENUE: VenueId = "maalbeek";

/** The venue switch order: GC de Maalbeek first, The Sister second. */
const VENUE_ORDER: readonly VenueId[] = ["maalbeek", "sister"];

interface CalendarProps {
  readonly copy: DatesCopy;
  readonly downloadUrl: string;
  /** Accessible name for the venue switch group ("Lieu" / "Venue"). */
  readonly switchAriaLabel: string;
}

interface LegendItem {
  /** `discovery` is a filled square: the whole day cell is coloured. */
  readonly dotVariant: "primary" | "alt" | "discovery";
  readonly label: string;
  readonly detail: string;
}

/**
 * The #dates calendar island (#23, the third CSS module of #9): the venue
 * switch with `gb.venue` persistence, the download link, the lead, the
 * legend, the month grid, the discovery-initiation note and the Sister
 * partial-season note — everything that changes when the venue changes.
 *
 * All copy arrives as props from the server (the SiteHeader pattern); the
 * schedule and programme data are imported from the content model. The
 * month-grid geometry comes from the pure `lib/calendar.ts` functions; the
 * day-cell styling lives in Calendar.module.css.
 *
 * The current-month highlight reads the Brussels wall clock once on mount
 * (brusselsToday from content/season.ts) — the static export cannot know
 * "today" at build time — and fails closed to no highlight: outside the
 * displayed venue's schedule, or on any Intl failure, no month card and no
 * day cell is marked. The same reading decides the discovery note: it
 * shows until the venue's last discovery day has passed, and never before
 * the clock is read (fail-closed).
 *
 * Keyboard: the venue switch buttons are real `<button>`s with
 * `aria-pressed`, so they are focusable and activatable by keyboard. The
 * month grid is a static read-only display — no per-day interaction.
 */
export function Calendar({
  copy,
  downloadUrl,
  switchAriaLabel,
}: CalendarProps) {
  const [venue, setVenue] = useState<VenueId>(DEFAULT_VENUE);
  // The Brussels "today" for the current-month highlight; null until the
  // mount effect runs (and on any Intl failure — fail-closed).
  const [today, setToday] = useState<BrusselsToday | null>(null);

  // Hydrate the stored venue after mount (the prototype reads localStorage
  // synchronously; we defer to an effect to avoid a hydration mismatch).
  // The setState is wrapped in a callback, matching the SiteHeader scroll
  // pattern, to satisfy the react-hooks/set-state-in-effect rule.
  useEffect(() => {
    const hydrate = () => {
      try {
        const stored = localStorage.getItem(VENUE_STORAGE_KEY);
        if (stored === "sister" || stored === "maalbeek") {
          setVenue(stored);
        }
      } catch {
        // localStorage unavailable (private mode, etc.) — keep the default.
      }
    };
    hydrate();
  }, []);

  // The current-month highlight is computed once on mount: the exported
  // HTML is built ahead of time, so "today" only exists in the visitor's
  // browser. The setState is wrapped in a callback, matching the venue
  // hydration above, to satisfy the react-hooks/set-state-in-effect rule.
  // No timer: a page left open across a month boundary keeps its first
  // reading until reload, like the pre-paint season script.
  useEffect(() => {
    const hydrate = () => {
      setToday(brusselsToday(new Date()));
    };
    hydrate();
  }, []);

  const selectVenue = (next: VenueId) => {
    setVenue(next);
    try {
      localStorage.setItem(VENUE_STORAGE_KEY, next);
    } catch {
      // localStorage unavailable — the switch still works for this session.
    }
  };

  const programme = PROGRAMME[venue];
  const sessions = SCHEDULE[venue];
  const months = getSeasonMonths(sessions.map((s) => s.date));
  const note = copy.note[venue];
  const discoveryDays = discoveryDates(venue);
  const lastDiscoveryDay = discoveryDays[discoveryDays.length - 1];
  const discoveryNote = copy.discoveryNote[venue];
  const showDiscoveryNote =
    discoveryNote !== null &&
    lastDiscoveryDay !== undefined &&
    today !== null &&
    today.iso <= lastDiscoveryDay;
  const legend = deriveLegend(venue, programme, copy, discoveryDays.length > 0);

  // The current month card: the one whose year/month matches the Brussels
  // today. When today falls outside the venue's schedule no card matches —
  // fail-closed, no highlight.
  const isCurrentMonth = (month: CalendarMonth) =>
    today !== null && month.year === today.year && month.month === today.month;

  // Index sessions by date for O(1) cell lookup.
  const sessionsByDate = new Map<IsoDate, SessionKind>();
  for (const session of sessions) {
    sessionsByDate.set(session.date, kindOf(session));
  }

  return (
    <>
      <div
        data-reveal
        className="mb-[1.4rem] flex flex-wrap items-center gap-[0.8rem]"
      >
        <div
          role="group"
          aria-label={switchAriaLabel}
          className="inline-flex max-w-full gap-[2px] rounded-full border border-line bg-surface p-[4px]"
        >
          {VENUE_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={venue === id}
              onClick={() => selectVenue(id)}
              className="flex-1 cursor-pointer rounded-full border-0 bg-transparent px-[1.1rem] py-[0.55rem] text-[0.92rem] leading-[1.25] font-semibold text-muted transition-[background-color,color] duration-150 hover:text-ink aria-pressed:bg-navy aria-pressed:text-cream"
            >
              {copy.switch[id]}
            </button>
          ))}
        </div>
        <a
          href={downloadUrl}
          target="_blank"
          rel="noopener"
          className="inline-flex flex-none items-center justify-center gap-[0.55rem] rounded-full border border-[oklch(0.2822_0.1124_-83.57_/_0.35)] bg-transparent px-[1.5rem] py-[0.85rem] text-center text-base leading-[1.2] font-semibold tracking-[0.01em] text-ink no-underline transition-[background-color,color,border-color,transform] duration-150 hover:-translate-y-px hover:border-ink hover:bg-ink hover:text-canvas active:translate-y-px motion-reduce:transform-none"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
            className="h-[1.1em] w-[1.1em]"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M8 3v4M16 3v4M3 9h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" />
          </svg>
          <span>{copy.download}</span>
        </a>
      </div>

      <p
        data-reveal
        className="m-0 mb-[1.2rem] max-w-[65ch] text-[1.05rem] leading-[1.65] text-muted"
      >
        {copy.lead}
      </p>

      {showDiscoveryNote && (
        <p
          data-discovery-note
          className="m-0 mb-[1.4rem] max-w-[65ch] rounded-panel border border-accent bg-surface px-[1.2rem] py-[0.9rem] text-[0.95rem] leading-[1.6] font-semibold text-ink"
        >
          {discoveryNote}
        </p>
      )}

      <div data-reveal>
        <ul className="m-0 mb-[1.4rem] flex list-none flex-wrap items-baseline gap-[0.5rem_1.6rem] p-0">
          {legend.map((item, index) => (
            <li
              key={index}
              className="flex items-baseline gap-[0.5rem] text-[0.88rem] leading-[1.5] text-muted"
            >
              <span
                className={`h-[10px] w-[10px] flex-none self-center ${
                  item.dotVariant === "discovery"
                    ? "rounded-[3px] bg-accent"
                    : item.dotVariant === "primary"
                      ? "rounded-full bg-navy"
                      : "rounded-full bg-accent"
                }`}
              />
              <span>
                <strong className="font-semibold text-ink">{item.label}</strong>{" "}
                — {item.detail}
              </span>
            </li>
          ))}
        </ul>

        <div className="grid gap-[1.4rem] [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
          {months.map((month) => (
            <article
              key={`${month.year}-${month.month}`}
              className={
                isCurrentMonth(month)
                  ? `${styles.month} ${styles.monthCurrent}`
                  : styles.month
              }
              aria-current={isCurrentMonth(month) ? "true" : undefined}
            >
              <h3 className={styles.monthName}>
                {copy.months[month.month]}{" "}
                <span className={styles.year}>{month.year}</span>
              </h3>
              <div className={styles.weekdays}>
                {copy.weekdays.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>
              <div className={styles.grid}>
                {month.cells.map((cell, index) => {
                  if (cell.date === null) {
                    return (
                      <span
                        key={index}
                        className={`${styles.day} ${styles.dayBlank}`}
                      />
                    );
                  }
                  const kind = sessionsByDate.get(cell.date);
                  const isToday = today !== null && cell.date === today.iso;
                  const kindClass =
                    kind === undefined
                      ? styles.day
                      : kind === "discovery"
                        ? `${styles.day} ${styles.dayDiscovery}`
                        : venue === "maalbeek"
                          ? `${styles.day} ${styles.dayGc}`
                          : kind === "practice"
                            ? `${styles.day} ${styles.dayPractice}`
                            : `${styles.day} ${styles.dayClass}`;
                  const className = isToday
                    ? `${kindClass} ${styles.dayToday}`
                    : kindClass;
                  const title =
                    kind === undefined
                      ? undefined
                      : dayTooltip(venue, kind, programme, copy);
                  return (
                    <span
                      key={index}
                      className={className}
                      title={title}
                      aria-current={isToday ? "date" : undefined}
                    >
                      {cell.dayOfMonth}
                    </span>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </div>

      {note !== null && (
        <p
          data-reveal
          className="m-0 mt-[1.8rem] rounded-panel border border-line bg-surface px-[1.4rem] py-[1.15rem] text-center text-[0.95rem] leading-[1.6] text-muted"
        >
          {note}
        </p>
      )}
    </>
  );
}

/**
 * Derive the legend items from the programme. The prototype hardcodes two
 * items per venue; here they follow from PROGRAMME's structure:
 *
 * - A venue with only `classDay` (maalbeek): one item per slot, each showing
 *   its time range on both weekly days (Monday and Thursday).
 * - A venue with `classDay` + `practiceDay` (sister): one combined item for
 *   the class day (all slots' time ranges), one for the practice day.
 * - A venue whose schedule holds discovery days: one more item for the
 *   discovery day, whatever the pattern above.
 */
function deriveLegend(
  venue: VenueId,
  programme: Programme,
  copy: DatesCopy,
  hasDiscoveryDays: boolean,
): LegendItem[] {
  const items: LegendItem[] = [];
  const { classDay, practiceDay, discoveryDay } = programme;

  if (practiceDay === undefined) {
    // Maalbeek pattern: one legend item per class-day slot, with weekdays.
    // The prototype shows "lun. 19:30–20:30 · jeu. 19:30–20:30" — Monday and
    // Thursday are columns 0 and 3 in the Monday-first week.
    const monday = copy.weekdays[0];
    const thursday = copy.weekdays[3];
    classDay.forEach((slot, index) => {
      items.push({
        dotVariant: index === 0 ? "primary" : "alt",
        label: copy.legend[slot.label],
        detail: `${monday} ${slot.start}–${slot.end} · ${thursday} ${slot.start}–${slot.end}`,
      });
    });
  } else {
    // Sister pattern: one combined item for the class day, one for practice.
    const classDetail = classDay
      .map((slot) => `${slot.start}–${slot.end}`)
      .join(" · ");
    items.push({
      dotVariant: "primary",
      label: copy.legend.coursavance,
      detail: classDetail,
    });
    const practiceDetail = practiceDay
      .map((slot) => `${slot.start}–${slot.end}`)
      .join(" · ");
    items.push({
      dotVariant: "alt",
      label: copy.legend.pratique,
      detail: practiceDetail,
    });
  }

  if (hasDiscoveryDays && discoveryDay !== undefined) {
    for (const slot of discoveryDay) {
      items.push({
        dotVariant: "discovery",
        label: copy.legend[slot.label],
        detail: `${slot.start}–${slot.end}`,
      });
    }
  }

  return items;
}

/**
 * The day-cell `title` tooltip, derived from the programme slots. Matches
 * the prototype's `classDayTitle`:
 *
 * - Maalbeek: "Cours débutant 19:30–20:30 · Cours intermédiaire 20:30–21:30"
 * - Sister class: "Cours 19:30–20:30 · Pratique 20:30–21:30"
 * - Sister practice: "Pratique · 19:30–21:30"
 * - Discovery day: "Initiation découverte + pratique 19:30–21:30"
 */
function dayTooltip(
  venue: VenueId,
  kind: SessionKind,
  programme: Programme,
  copy: DatesCopy,
): string {
  const { classDay, practiceDay, discoveryDay } = programme;

  if (kind === "discovery" && discoveryDay) {
    return discoveryDay
      .map((slot) => `${copy.legend[slot.label]} ${slot.start}–${slot.end}`)
      .join(" · ");
  }

  if (venue === "sister" && kind === "practice" && practiceDay) {
    const times = practiceDay
      .map((slot) => `${slot.start}–${slot.end}`)
      .join(" · ");
    return `${copy.legend.pratique} · ${times}`;
  }

  // Class day (both venues): join each slot's label + time range.
  return classDay
    .map((slot) => {
      // The prototype uses "cours" (not "coursavance") for the Sister's
      // first class-day slot in the tooltip, unlike the legend.
      const label =
        venue === "sister" && slot.label === "coursavance"
          ? copy.legend.cours
          : copy.legend[slot.label];
      return `${label} ${slot.start}–${slot.end}`;
    })
    .join(" · ");
}
