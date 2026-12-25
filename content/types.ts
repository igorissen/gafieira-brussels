export type Locale = "fr" | "en";

export type VenueId = "maalbeek" | "sister";

/**
 * A discovery campaign (see GLOSSARY.md): a span of days during which five
 * strings promote the discovery initiation. Summer recurs every year;
 * `january2027` is one-off.
 */
export type Campaign = "summer" | "january2027";

/** The copy variant on screen: the regular strings, or a campaign's. */
export type Season = "regular" | Campaign;

/**
 * A seasonal theme (see GLOSSARY.md): a span of days during which the site
 * wears a fixed visual dressing — a palette plus an effect — instead of its
 * regular look. Independent of a **Discovery campaign**: both can be active
 * on the same day, and each has its own opt-out (#30).
 */
export type ThemeName = "christmas" | "newyear";

/** The visual variant on screen: the regular look, or a theme's. */
export type Theme = "regular" | ThemeName;

/** A copy position whose text is swapped before paint, in summer. */
export type SeasonalSlot =
  "cta.header" | "hero.subhead" | "cta.hero" | "lieux.note" | "contact.intro";

/** The labels a calendar legend, a day tooltip or a cell style can derive from. */
export type ScheduleLabel =
  | "cours"
  | "coursavance"
  | "pratique"
  | "debutant"
  | "intermediaire"
  | "decouverte";

/**
 * One dated occurrence at a venue. A `discovery` day replaces the venue's
 * usual class day with a discovery initiation.
 */
export type SessionKind = "class" | "practice" | "discovery";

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

/** The theme opt-out (#30): one button that hides the decorations. */
export interface ThemeOptoutCopy {
  button: string;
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

export interface DatesCopy {
  title: string;
  download: string;
  lead: string;
  switch: Record<VenueId, string>;
  note: Record<VenueId, string | null>;
  /**
   * Shown above the calendar until the venue's last discovery day has
   * passed (Brussels time); null for a venue without one.
   */
  discoveryNote: Record<VenueId, string | null>;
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
  /** JSON-LD `Event.name` of a discovery initiation. */
  discoveryEventName: string;
  /** JSON-LD `Event.description` of a discovery initiation. */
  discoveryEventDescription: string;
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
  themeOptout: ThemeOptoutCopy;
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
