import { getDictionary } from "../content/dictionary";
import { CALENDAR_URL } from "../content/links";
import type { Locale } from "../content/types";
import { Calendar } from "./Calendar";
import { PriceLine } from "./PriceLine";

/**
 * The #dates section (#23), a parity port of the prototype: the h2 and the
 * Calendar island (venue switch, download link, lead, price, legend, month
 * grid, Sister note). The section sits on the canvas background (the
 * prototype's `.section.dates` carries no `section--surface`).
 *
 * A server component taking `locale` and reading the dictionary itself (the
 * Hero/Danse/Professeur/Lieux pattern). The only client JS is the Calendar
 * island (#9's inventory: the month-grid calendar is the third CSS module).
 *
 * The switch group's accessible name ("Lieu" / "Venue") is not in the
 * dictionary — the prototype hardcodes `aria-label="Lieu"` in the FR HTML
 * and never translates it. It is passed here as a prop so the string lives
 * beside the section that uses it, not inside the client bundle.
 */
export function Dates({ locale }: { readonly locale: Locale }) {
  const dict = getDictionary(locale);
  const switchAriaLabel = locale === "fr" ? "Lieu" : "Venue";

  return (
    <section id="dates" className="py-section">
      <div className="container-site">
        <h2
          data-reveal
          className="m-0 mb-[1.1rem] font-display text-h2 font-medium"
        >
          {dict.dates.title}
        </h2>
        <Calendar
          copy={dict.dates}
          downloadUrl={CALENDAR_URL}
          priceLine={<PriceLine locale={locale} />}
          switchAriaLabel={switchAriaLabel}
        />
      </div>
    </section>
  );
}
