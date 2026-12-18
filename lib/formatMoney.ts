import type { Locale } from "../content/types";

const LOCALE_TAGS: Record<Locale, string> = { fr: "fr-BE", en: "en" };

/**
 * Whole euros, locale-aware: `10 €` in French, `€10` in English. `Intl` uses a
 * no-break space in French; the prototype uses a plain one, so normalise it.
 */
export function formatMoney(
  amount: number,
  locale: Locale,
  currency = "EUR",
): string {
  return new Intl.NumberFormat(LOCALE_TAGS[locale], {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/[\u00a0\u202f]/g, " ");
}
