import { getDictionary } from "../content/dictionary";
import type { Locale, VenueId } from "../content/types";
import { VENUES } from "../content/venues";

/** The prototype's reading order: The Sister first, GC de Maalbeek second. */
const CARD_ORDER: readonly VenueId[] = ["sister", "maalbeek"];

/**
 * The #lieux section (#22), a parity port of the prototype: the h2, the two
 * venue cards (name, days, pin + address, outbound Maps link) and the venue
 * note slot, on the canvas background (the prototype's `.section.lieux`
 * carries no `section--surface`).
 *
 * A server component taking `locale` and reading the dictionary itself (the
 * Hero/Danse/Professeur pattern). All styling is utilities (#9 allows exactly
 * three CSS modules, none of them this section's).
 *
 * Card order is the prototype's reading order — The Sister first, GC de
 * Maalbeek second — not the `VENUES` record's key order. The venue name is
 * the proper noun from the content model (identical in both locales); days
 * and address come from the dictionary; the Maps URL is the explicit
 * `mapsUrl` from the content model, one URL serving both locales.
 *
 * The cards grid is the prototype's `.lieux__cards`: single column, two
 * equal columns at the 720px breakpoint (`sm:` here, not Tailwind's stock
 * 640px). The reveal stagger is the prototype's `--d` custom property: 0 on
 * the h2, the first card and the note, 90 ms on the second card
 * (`.lieux__cards .venue:nth-child(2)`).
 *
 * Seasonal contract (#6), as the Hero's slots: the note renders the
 * **regular** string only, marked `data-seasonal="lieux.note"` with
 * `suppressHydrationWarning` for the pre-paint swap the seasonal slice (#25)
 * owns. The summer copy stays in the dictionary, unrendered.
 */
export function Lieux({ locale }: { readonly locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <section id="lieux" className="py-section">
      <div className="container-site">
        <h2
          data-reveal
          className="m-0 mb-[1.1rem] font-display text-h2 font-medium"
        >
          {dict.lieux.title}
        </h2>
        <div className="grid gap-[1.6rem] sm:grid-cols-2">
          {CARD_ORDER.map((id, index) => {
            const venue = VENUES[id];
            const copy = dict.lieux.venues[id];
            // The space before the interpolation in the class string below
            // is load-bearing: the Tailwind scanner drops a class candidate
            // that directly touches an interpolation, which silently keeps
            // the rule out of the production CSS while the class stays in
            // the HTML.
            return (
              <article
                key={id}
                data-reveal
                className={`flex flex-col gap-[0.7rem] rounded-card border border-line bg-surface px-[1.6rem] pt-[1.5rem] pb-[1.7rem] ${index === 1 ? "[--d:90ms]" : ""}`}
              >
                <h3 className="m-0 font-display text-[1.4rem] leading-[1.15] font-medium">
                  {venue.name}
                </h3>
                <p className="m-0 text-[0.95rem] font-semibold text-ink">
                  {copy.days}
                </p>
                <p className="m-0 mt-[0.35rem] flex items-start gap-[0.5rem] text-[0.95rem] text-muted">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                    className="mt-[0.2em] h-[1.05em] w-[1.05em] flex-none text-ink"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{copy.address}</span>
                </p>
                <p className="m-0 mt-[0.4rem]">
                  <a
                    href={venue.mapsUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-[0.45rem] border-b-[1.5px] border-b-ink text-[0.95rem] font-semibold text-ink no-underline hover:border-b-accent"
                  >
                    {dict.lieux.mapsLabel}
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      aria-hidden="true"
                      className="h-[1em] w-[1em]"
                    >
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <path d="M15 3h6v6" />
                      <path d="M10 14 21 3" />
                    </svg>
                  </a>
                </p>
              </article>
            );
          })}
        </div>
        <p
          data-reveal
          data-seasonal="lieux.note"
          suppressHydrationWarning
          className="m-0 mt-[1.8rem] rounded-panel border border-line bg-surface px-[1.4rem] py-[1.15rem] text-center text-[0.98rem] leading-[1.6]"
        >
          {dict.seasonal["lieux.note"].regular}
        </p>
      </div>
    </section>
  );
}
