import { getDictionary } from "../content/dictionary";
import type { Locale } from "../content/types";
import { Button } from "./Button";
import backdrop from "./MediaBackdrop.module.css";
import { ResponsiveImage } from "./ResponsiveImage";

/**
 * The #accueil hero (#19), a parity port of the prototype's full-bleed
 * first section: the ResponsiveImage backdrop (hero/floor, eager + high
 * priority, 100vw), the navy scrim, then the display copy over it.
 *
 * Seasonal contract (#6): the subhead and the CTA render the **regular**
 * strings only, marked `data-seasonal` with `suppressHydrationWarning` for
 * the pre-paint swap the seasonal slice (#25) owns. The opt-out markup is
 * present but hidden — visibility is the `[data-optout]` rule in
 * globals.css driven off `html[data-season]`, never a `hidden` attribute.
 * The `<p>` deliberately carries no display utility: utilities outrank the
 * base-layer hiding rule, and the seasonal slice's
 * `html[data-season]:not([data-season="regular"]) [data-optout]` rule
 * supplies the display when the time comes. The h1 carries `tabIndex={-1}`
 * as the opt-out's focus target (#6).
 *
 * Under it sits the theme opt-out (#30): one "hide decorations" button,
 * shown by the `[data-theme-optout]` rule only while a seasonal theme is
 * active, under the same no-display-utility rule. Its click handler lives
 * in the SeasonScript; it moves focus to the same h1.
 *
 * The reveal stagger is the prototype's `--d` custom property on each
 * child (#9): 0 / 80 / 160 / 240 / 320 / 400 ms down the content column.
 */
export function Hero({ locale }: { readonly locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <section
      id="accueil"
      className="relative flex min-h-svh items-center overflow-hidden bg-navy"
    >
      <ResponsiveImage
        image="hero/floor"
        alt={dict.hero.imageAlt}
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className={backdrop.img}
      />
      <div
        className={`${backdrop.scrim} ${backdrop.scrimHero}`}
        aria-hidden="true"
      />
      <div className="container-site relative z-[1] max-w-[660px] pt-[120px] pb-[72px] text-cream">
        <h1
          data-reveal
          tabIndex={-1}
          className="m-0 mb-[0.7rem] font-display text-hero font-medium"
        >
          {dict.hero.title}
        </h1>
        <p
          data-reveal
          className="m-0 mb-[1.2rem] font-display text-hero-sub text-cream-soft italic [--d:80ms]"
        >
          {dict.hero.sub}
        </p>
        <p
          data-reveal
          data-seasonal="hero.subhead"
          suppressHydrationWarning
          className="m-0 mb-[2rem] max-w-[34rem] text-[1.05rem] leading-[1.6] text-[oklch(0.9495_0.014_88.68_/_0.85)] [--d:160ms]"
        >
          {dict.seasonal["hero.subhead"].regular}
        </p>
        <div
          data-reveal
          className="flex flex-wrap items-center gap-[0.9rem] [--d:240ms]"
        >
          <Button
            href="#contact"
            size="large"
            data-seasonal="cta.hero"
            suppressHydrationWarning
          >
            {dict.seasonal["cta.hero"].regular}
          </Button>
        </div>
        <p
          data-reveal
          data-optout
          className="mt-[1.5rem] flex-wrap items-baseline gap-x-[0.55rem] gap-y-[0.4rem] text-[0.92rem] text-[oklch(0.9495_0.014_88.68_/_0.82)] [--d:320ms]"
        >
          <span>{dict.optout.text}</span>
          <button
            type="button"
            className="m-0 cursor-pointer border-0 bg-transparent p-0 text-cream underline underline-offset-[3px] hover:decoration-accent [font-family:inherit] [font-size:inherit] [line-height:inherit] font-semibold"
          >
            {dict.optout.link}
          </button>
        </p>
        <p
          data-reveal
          data-theme-optout
          className="mt-[1rem] text-[0.92rem] [--d:400ms]"
        >
          <button
            type="button"
            className="m-0 cursor-pointer border-0 bg-transparent p-0 text-cream underline underline-offset-[3px] hover:decoration-accent [font-family:inherit] [font-size:inherit] [line-height:inherit] font-semibold"
          >
            {dict.themeOptout.button}
          </button>
        </p>
      </div>
    </section>
  );
}
