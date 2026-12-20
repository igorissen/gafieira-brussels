import type { ReactNode } from "react";
import { CHANNELS, type ChannelId } from "../content/channels";
import { getDictionary } from "../content/dictionary";
import type { Locale } from "../content/types";
import { Button } from "./Button";
import backdrop from "./MediaBackdrop.module.css";
import { ResponsiveImage } from "./ResponsiveImage";

/*
 * The channel icons, ported verbatim from the prototype's inline SVGs. Each
 * is decorative (`aria-hidden`): the link's accessible name is its visible
 * label, so no aria-label is needed. Sized by the prototype's
 * `.btn svg { width: 1.15em; height: 1.15em; flex: none }` as utilities.
 */
const iconClassName = "h-[1.15em] w-[1.15em] flex-none";

const CHANNEL_ICONS: Record<ChannelId, ReactNode> = {
  whatsapp: (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={iconClassName}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  ),
  signal: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
      className={iconClassName}
    >
      <path d="M12 3.5a8.9 8.9 0 0 1 8.9 7.4c0 4.1-4 7.4-8.9 7.4a10.7 10.7 0 0 1-2.1-.2l-3.4 1.9.8-2.2c-2.2-1.2-3.7-3.4-3.7-6.9 0-4.1 4-7.4 8.9-7.4z" />
      <path
        d="M14.2 6.4 9.6 11h2.7l-1 6.6 4.6-4.6h-2.7l1-6.6z"
        fill="currentColor"
        stroke="none"
        strokeLinejoin="round"
      />
    </svg>
  ),
  telegram: (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={iconClassName}
    >
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  ),
  email: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      className={iconClassName}
    >
      <path d="M5 8l7 5 7-5" />
      <path d="M3 5h18v14H3z" />
    </svg>
  ),
};

/**
 * The #contact section (#24), a parity port of the prototype: the hero/room
 * backdrop (the prototype's `hero.jpeg` group photo, per #8's source table)
 * under the contact scrim, the h2 and lead, and the four channel buttons
 * with their icons. A server component taking `locale` and reading the
 * dictionary itself (the Hero/Lieux pattern).
 *
 * The backdrop is decorative: the prototype marks it `alt=""`
 * `aria-hidden="true"`; the empty alt alone already removes it from the
 * accessibility tree, so the redundant aria-hidden is not ported.
 *
 * The channel buttons are Button's secondary/large pill; their cream-on-navy
 * colours are the prototype's `.contact .btn--secondary` override, which
 * lives in MediaBackdrop.module.css as child colour inheritance — utilities
 * cannot reliably override Button's ink-based variant (see that module's
 * comment). The channels, their order, hrefs and labels come from the
 * content model (`CHANNELS`), one list shared by both locales; the external
 * ones open in a new tab with `rel="noopener"`, the email is a plain
 * `mailto:`.
 *
 * The grid is the prototype's `.contact__grid`: single column with a 2rem
 * gap, two columns (5fr/6fr, 3.5rem gap) at the 820px breakpoint (`md:`
 * here). The reveal stagger is the prototype's `--d` custom property: 0 on
 * the h2, 70 ms on the lead, 140 ms on the actions.
 *
 * Seasonal contract (#6), as the Hero's slots: the lead renders the
 * **regular** string only, marked `data-seasonal="contact.intro"` with
 * `suppressHydrationWarning` for the pre-paint swap the seasonal slice (#25)
 * owns. The summer copy stays in the dictionary, unrendered.
 */
export function Contact({ locale }: { readonly locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-navy py-section text-cream"
    >
      <ResponsiveImage
        image="hero/room"
        alt=""
        sizes="100vw"
        className={backdrop.img}
      />
      <div
        className={`${backdrop.scrim} ${backdrop.scrimContact}`}
        aria-hidden="true"
      />
      <div className="container-site relative z-[1]">
        <div className="grid items-start gap-[2rem] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-[3.5rem]">
          <div>
            <h2
              data-reveal
              className="m-0 mb-[1.1rem] font-display text-h2 font-medium"
            >
              {dict.contact.title}
            </h2>
            <p
              data-reveal
              data-seasonal="contact.intro"
              suppressHydrationWarning
              className="m-0 mb-[1.4rem] max-w-[46ch] text-[1.05rem] leading-[1.65] text-[oklch(0.9495_0.014_88.68_/_0.82)] [--d:70ms]"
            >
              {dict.seasonal["contact.intro"].regular}
            </p>
          </div>
          <div
            data-reveal
            className={`grid gap-[0.9rem] [--d:140ms] ${backdrop.channelButtons}`}
          >
            {CHANNELS.map((channel) => (
              <Button
                key={channel.id}
                variant="secondary"
                size="large"
                href={channel.href}
                target={channel.external ? "_blank" : undefined}
                rel={channel.external ? "noopener" : undefined}
              >
                {CHANNEL_ICONS[channel.id]}
                {channel.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
