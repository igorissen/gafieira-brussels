/** The iCloud published calendar, one opaque link shared by both locales. */
export const CALENDAR_URL =
  "https://p176-caldav.icloud.com/published/2/NDE0NTk0MjIwNDE0NTk0MhxwR8zh7IQYfWCaC7lm-qrLAkVt7isQ2kARKeQ-wNkdKG1LsmNJYloFOvEESpfiu55PWiBghRcPf5pFEezL-xI";

/**
 * Section ids stay French in both locales, so the hash a visitor is sitting
 * on survives the locale toggle (#5). Invisible to visitors.
 */
export const SECTION_IDS = [
  "accueil",
  "danse",
  "professeur",
  "lieux",
  "dates",
  "contact",
] as const;

/** The nav items, in order; the wordmark carries `accueil`. */
export const NAV_SECTION_IDS = [
  "danse",
  "professeur",
  "lieux",
  "dates",
  "contact",
] as const;
