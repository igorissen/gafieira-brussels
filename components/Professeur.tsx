import { getDictionary } from "../content/dictionary";
import type { Locale } from "../content/types";
import { ResponsiveImage } from "./ResponsiveImage";

/**
 * The #professeur section (#21), a parity port of the prototype: the h2,
 * the 4:5 portrait through the build-time crop (portrait/teacher) with its
 * offset border, and the name + bio on the surface background.
 *
 * A server component taking `locale` and reading the dictionary itself (the
 * Hero/Danse pattern). All styling is utilities (#9 allows exactly three
 * CSS modules, none of them this section's).
 *
 * The offset border is the prototype's `.prof__photo::before`: an absolutely
 * positioned pseudo-element behind the photo, translated (0, 14px) on mobile
 * and (14px, 14px) at the 820px breakpoint — written here as a `before:`
 * variant on the photo wrapper. The photo fills its aspect-[4/5] box
 * absolutely (the MediaBackdrop .img pattern) so `object-fit: cover` holds,
 * with `object-position: center top` per the prototype.
 *
 * Placement and `sizes` per #8: portrait/teacher (4:5 crop, widths
 * 600/800/1200/1600), `sizes="(min-width:820px) 440px, 100vw"` — the
 * prototype's own breakpoint and slot width.
 *
 * Reveal stagger is the prototype's `--d` custom property on each element
 * (#9): 0 on the h2 and the photo, 80 ms on the text column.
 */
export function Professeur({ locale }: { readonly locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <section id="professeur" className="bg-surface py-section">
      <div className="container-site">
        <h2
          data-reveal
          className="m-0 mb-[1.1rem] font-display text-h2 font-medium"
        >
          {dict.prof.title}
        </h2>
        <div className="grid gap-[2.25rem] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center md:gap-[3.5rem]">
          <div
            data-reveal
            className="relative mx-auto w-[min(440px,100%)] before:absolute before:inset-0 before:translate-y-[14px] before:rounded-card before:border before:border-line before:content-[''] md:mx-0 md:before:translate-x-[14px]"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-line shadow-card">
              <ResponsiveImage
                image="portrait/teacher"
                alt={dict.prof.imageAlt}
                sizes="(min-width:820px) 440px, 100vw"
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            </div>
          </div>
          <div data-reveal className="[--d:80ms]">
            <p className="m-0 mb-[1rem] font-display text-name font-medium">
              {dict.prof.name}
            </p>
            <p className="m-0 max-w-[56ch] text-[1.05rem] leading-[1.7]">
              {dict.prof.bio}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
