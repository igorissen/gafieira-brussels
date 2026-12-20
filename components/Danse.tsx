import { getDictionary } from "../content/dictionary";
import type { Locale } from "../content/types";
import { video, videoDimensions } from "../lib/media";
import { ResponsiveImage } from "./ResponsiveImage";
import { VideoFigure } from "./VideoFigure";

/**
 * The #danse section (#20), a parity port of the prototype: eyebrow, h2,
 * lead, the three counter-numbered points, the two staggered action photos
 * and the video island. A server component taking `locale` and reading the
 * dictionary itself (the Hero pattern); the only client JS is the
 * VideoFigure island (#9's inventory).
 *
 * All styling is utilities (#9 allows exactly three CSS modules, none of
 * them this section's): the points' decimal-leading-zero counter is
 * arbitrary properties plus a `before:` variant, and the reveal stagger is
 * the prototype's `--d` custom property on each element — 0 on the copy,
 * 70/140 ms down the points, 120 ms on the second photo.
 *
 * Placements and `sizes` per #8: action/couple (the main photo)
 * `(min-width:1024px) 380px, 100vw`, action/floor (the overlapping second
 * photo) `(min-width:1024px) 213px, 56vw`. Both images fill their box
 * absolutely (the MediaBackdrop .img pattern) so `object-fit: cover` holds
 * against the aspect-ratio wrappers.
 */
export function Danse({ locale }: { readonly locale: Locale }) {
  const dict = getDictionary(locale);
  const pointDelays = ["", "[--d:70ms]", "[--d:140ms]"] as const;

  return (
    <section id="danse" className="py-section">
      <div className="container-site">
        <p
          data-reveal
          className="m-0 mb-[1rem] flex items-center gap-[0.6rem] text-[0.8rem] font-semibold tracking-[0.16em] text-accent-text uppercase before:h-[10px] before:w-[10px] before:flex-none before:rounded-[2px] before:bg-accent before:content-['']"
        >
          {dict.danse.eyebrow}
        </p>
        <h2
          data-reveal
          className="m-0 mb-[1.1rem] font-display text-h2 font-medium"
        >
          {dict.danse.title}
        </h2>
        <p
          data-reveal
          className="m-0 mb-[2.2rem] max-w-[65ch] text-[1.05rem] leading-[1.65] text-muted"
        >
          {dict.danse.intro}
        </p>
        <div className="grid gap-[2.5rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)] lg:items-start lg:gap-[2.75rem]">
          <ol className="[counter-reset:pt]">
            {dict.danse.points.map((point, index) => (
              <li
                key={index}
                data-reveal
                className={`grid grid-cols-[auto_1fr] gap-[1rem] border-t border-line pt-[1.15rem] pb-[1.3rem] [counter-increment:pt] before:font-display before:text-[1.15rem] before:leading-[1.4] before:text-ink before:italic before:content-[counter(pt,decimal-leading-zero)] ${pointDelays[index]}`}
              >
                <p className="text-[1.02rem] leading-[1.6]">{point}</p>
              </li>
            ))}
          </ol>
          <div className="relative pb-[2.75rem]">
            <div
              data-reveal
              className="relative aspect-[3/4] overflow-hidden rounded-card bg-line shadow-card"
            >
              <ResponsiveImage
                image="action/couple"
                alt={dict.danse.imageAlts[0]}
                sizes="(min-width:1024px) 380px, 100vw"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
            <div
              data-reveal
              className="absolute right-0 bottom-0 w-[56%] aspect-[3/4] overflow-hidden rounded-[calc(var(--radius-card)_-_3px)] border-[7px] border-canvas bg-line shadow-card [--d:120ms]"
            >
              <ResponsiveImage
                image="action/floor"
                alt={dict.danse.imageAlts[1]}
                sizes="(min-width:1024px) 213px, 56vw"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </div>
          <div data-reveal className="relative mx-auto w-[min(340px,100%)]">
            <VideoFigure
              src={video.gafieira.path}
              poster={video.gafieira.poster.path}
              width={videoDimensions.width}
              height={videoDimensions.height}
              label={dict.danse.videoPlay}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
