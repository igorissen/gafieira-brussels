import type {
  IsoDate,
  ScheduleLabel,
  SessionKind,
  TimeOfDay,
  VenueId,
} from "./types";

export interface Slot {
  label: ScheduleLabel;
  start: TimeOfDay;
  end: TimeOfDay;
}

/** The weekly shape of a venue's sessions. */
export interface Programme {
  classDay: readonly Slot[];
  practiceDay?: readonly Slot[];
  /**
   * The evening of a discovery day: one slot covering the 1h30 initiation
   * and the 30 minutes of practice that follows it.
   */
  discoveryDay?: readonly Slot[];
}

/** One source for the calendar legend, the day tooltip and the cell styling. */
export const PROGRAMME: Record<VenueId, Programme> = {
  maalbeek: {
    classDay: [
      { label: "debutant", start: "19:30", end: "20:30" },
      { label: "intermediaire", start: "20:30", end: "21:30" },
    ],
    discoveryDay: [{ label: "decouverte", start: "19:30", end: "21:30" }],
  },
  sister: {
    classDay: [
      { label: "coursavance", start: "19:30", end: "20:30" },
      { label: "pratique", start: "20:30", end: "21:30" },
    ],
    practiceDay: [{ label: "pratique", start: "19:30", end: "21:30" }],
  },
};

/** A Maalbeek date is a class day unless marked as a discovery day. */
export interface MaalbeekSession {
  date: IsoDate;
  kind?: "discovery";
}

export interface SisterSession {
  date: IsoDate;
  kind: SessionKind;
}

/**
 * The prototype's rows, plus the January 2027 discovery days. `YYYY-MM-DD`
 * sorts and never shifts by timezone.
 */
export const SCHEDULE: {
  maalbeek: readonly MaalbeekSession[];
  sister: readonly SisterSession[];
} = {
  maalbeek: [
    { date: "2026-09-21" },
    { date: "2026-09-24" },
    { date: "2026-10-05" },
    { date: "2026-10-08" },
    { date: "2026-10-19" },
    { date: "2026-10-22" },
    { date: "2026-11-09" },
    { date: "2026-11-12" },
    { date: "2026-11-23" },
    { date: "2026-11-26" },
    { date: "2026-12-07" },
    { date: "2026-12-10" },
    { date: "2027-01-04", kind: "discovery" },
    { date: "2027-01-07", kind: "discovery" },
    { date: "2027-01-18" },
    { date: "2027-01-21" },
    { date: "2027-02-01" },
    { date: "2027-02-04" },
    { date: "2027-02-15" },
    { date: "2027-02-18" },
    { date: "2027-03-01" },
    { date: "2027-03-04" },
    { date: "2027-03-15" },
    { date: "2027-03-18" },
    { date: "2027-04-12" },
    { date: "2027-04-15" },
    { date: "2027-04-26" },
    { date: "2027-04-29" },
    { date: "2027-05-10" },
    { date: "2027-05-13" },
    { date: "2027-05-24" },
    { date: "2027-05-27" },
    { date: "2027-06-07" },
    { date: "2027-06-10" },
    { date: "2027-06-21" },
    { date: "2027-06-24" },
  ],
  sister: [
    { date: "2026-09-11", kind: "class" },
    { date: "2026-09-18", kind: "practice" },
    { date: "2026-10-02", kind: "class" },
    { date: "2026-10-09", kind: "class" },
    { date: "2026-10-16", kind: "practice" },
    { date: "2026-10-23", kind: "class" },
    { date: "2026-10-30", kind: "class" },
    { date: "2026-11-06", kind: "class" },
    { date: "2026-11-20", kind: "practice" },
    { date: "2026-11-27", kind: "class" },
    { date: "2026-12-04", kind: "class" },
    { date: "2026-12-11", kind: "class" },
    { date: "2026-12-18", kind: "practice" },
  ],
};

/** A session's kind: Maalbeek dates default to a class day. */
export function kindOf(session: MaalbeekSession | SisterSession): SessionKind {
  return session.kind ?? "class";
}

/** A venue's discovery days, in date order. */
export function discoveryDates(venue: VenueId): readonly IsoDate[] {
  return SCHEDULE[venue]
    .filter((session) => kindOf(session) === "discovery")
    .map((session) => session.date);
}
