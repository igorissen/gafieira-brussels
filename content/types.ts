export type Locale = "fr" | "en";

export type VenueId = "maalbeek" | "sister";

/** The teaching year: a regular season, or the summer offer that replaces five strings. */
export type Season = "regular" | "summer";

/** A copy position whose text is swapped before paint, in summer. */
export type SeasonalSlot =
  "cta.header" | "hero.subhead" | "cta.hero" | "lieux.note" | "contact.intro";

/** The labels a calendar legend, a day tooltip or a cell style can derive from. */
export type ScheduleLabel =
  "cours" | "coursavance" | "pratique" | "debutant" | "intermediaire";

/** One dated occurrence at a venue. */
export type SessionKind = "class" | "practice";

/** `YYYY-MM-DD`: sorts lexicographically and never shifts with the local timezone. */
export type IsoDate = `${number}-${number}-${number}`;

/** `HH:MM`, 24-hour, Europe/Brussels wall time. */
export type TimeOfDay = `${number}:${number}`;

export interface NavCopy {
  danse: string;
  professeur: string;
  lieux: string;
  dates: string;
  contact: string;
}

export interface OptoutCopy {
  text: string;
  link: string;
}

export interface HeroCopy {
  title: string;
  sub: string;
  imageAlt: string;
}

export interface DanseCopy {
  eyebrow: string;
  title: string;
  intro: string;
  points: readonly [string, string, string];
  imageAlts: readonly [string, string];
  videoPlay: string;
}

export interface ProfCopy {
  title: string;
  name: string;
  bio: string;
  imageAlt: string;
}

export interface VenueCopy {
  days: string;
  address: string;
}

export interface LieuxCopy {
  title: string;
  mapsLabel: string;
  venues: Record<VenueId, VenueCopy>;
}

export interface PriceCopy {
  label: string;
  withSubscription: string;
  withoutSubscription: string;
  unit: string;
}

export interface DatesCopy {
  title: string;
  download: string;
  lead: string;
  price: PriceCopy;
  switch: Record<VenueId, string>;
  note: Record<VenueId, string | null>;
  legend: Record<ScheduleLabel, string>;
  months: readonly string[];
  /** Monday-first, so the calendar grid and its legend share one ordering. */
  weekdays: readonly string[];
}

export interface ContactCopy {
  title: string;
}

export interface FooterCopy {
  tagline: string;
}

/** The language toggle: one real link to the other locale, hash carried. */
export interface LocaleToggleCopy {
  /** The other locale's short code, shown on the toggle ("EN" on the FR page). */
  label: string;
  /** Accessible name for the toggle link. */
  ariaLabel: string;
}

export interface MetaCopy {
  title: string;
  description: string;
  /** JSON-LD `Course.name` (#10). */
  courseName: string;
  /** JSON-LD `Course.description` (#10). */
  courseDescription: string;
  /** JSON-LD `areaServed` city name ("Bruxelles" / "Brussels"). */
  areaServedName: string;
}

/**
 * Every string that reaches the DOM, once per locale. `fr` and `en` each
 * `satisfies Dictionary`, so a missing translation is a `tsc` error.
 */
export interface Dictionary {
  skip: string;
  /** Accessible name of the wordmark link back to the top. */
  brandAriaLabel: string;
  /** Accessible name of the primary `<nav>`. */
  navAriaLabel: string;
  /** Accessible name of the mobile-menu button. */
  menuAriaLabel: string;
  localeToggle: LocaleToggleCopy;
  nav: NavCopy;
  optout: OptoutCopy;
  hero: HeroCopy;
  danse: DanseCopy;
  prof: ProfCopy;
  lieux: LieuxCopy;
  dates: DatesCopy;
  contact: ContactCopy;
  footer: FooterCopy;
  seasonal: Record<SeasonalSlot, Record<Season, string>>;
  meta: MetaCopy;
}
