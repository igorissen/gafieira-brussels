import type { Metadata, Viewport } from "next";
import { Footer } from "../../components/Footer";
import { JsonLd } from "../../components/JsonLd";
import { RevealProvider } from "../../components/RevealProvider";
import { SeasonalEffects } from "../../components/SeasonalEffects";
import { SeasonScript } from "../../components/SeasonScript";
import { SiteHeader } from "../../components/SiteHeader";
import { getDictionary } from "../../content/dictionary";
import { NAV_SECTION_IDS } from "../../content/links";
import { fontVariables } from "../fonts";
import "../globals.css";

const locale = "fr" as const;
const dict = getDictionary(locale);

// The full metadata surface (#10): fr-BE / en / x-default hreflang,
// self-canonical with the trailing slash, OG/Twitter on the shared 1200×630
// image, robots and format detection. Copy comes from the dictionary.
export const metadata: Metadata = {
  metadataBase: new URL("https://gafieira.brussels"),
  title: dict.meta.title,
  description: dict.meta.description,
  alternates: {
    canonical: "/",
    languages: {
      "fr-BE": "/",
      en: "/en/",
      "x-default": "/",
    },
  },
  openGraph: {
    type: "website",
    siteName: "Gafieira Brussels",
    url: "/",
    title: dict.meta.title,
    description: dict.meta.description,
    locale: "fr_BE",
    alternateLocale: ["en_GB"],
    images: [
      {
        url: "/media/og/og-default.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: dict.hero.imageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: dict.meta.title,
    description: dict.meta.description,
    images: [{ url: "/media/og/og-default.jpg", alt: dict.hero.imageAlt }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#1E1E5F",
  colorScheme: "light",
};

export default function FrenchRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr-BE" className={fontVariables} suppressHydrationWarning>
      <body>
        {/*
         * The `.js` marker (#9): a plain inline script as the first child of
         * <body>, exactly where the prototype puts it. It executes
         * synchronously during parsing, before any content paints, so the
         * reveal hiding rule applies only when JS actually runs and never
         * blinks. (next/script beforeInteractive was tried and rejected: in
         * the static export it defers to async chunk loading.) <html>
         * carries suppressHydrationWarning because the class predates
         * hydration.
         */}
        <script
          dangerouslySetInnerHTML={{
            __html: 'document.documentElement.classList.add("js");',
          }}
        />
        <a
          href="#main"
          className="fixed top-[-100px] left-4 z-[100] rounded-full bg-navy px-[1.1rem] py-[0.7rem] font-semibold text-cream no-underline focus:top-4"
        >
          {dict.skip}
        </a>
        <SiteHeader
          locale={locale}
          brandAriaLabel={dict.brandAriaLabel}
          navAriaLabel={dict.navAriaLabel}
          menuAriaLabel={dict.menuAriaLabel}
          items={NAV_SECTION_IDS.map((id) => ({
            href: `#${id}`,
            label: dict.nav[id],
          }))}
          ctaLabel={dict.seasonal["cta.header"].regular}
          toggleLabel={dict.localeToggle.label}
          toggleAriaLabel={dict.localeToggle.ariaLabel}
        />
        {children}
        <Footer locale={locale} />
        <RevealProvider />
        <SeasonalEffects />
        <JsonLd locale={locale} />
        {/*
         * The seasonal pre-paint script (#6, #25): last in <body>, after
         * every [data-seasonal] node, before Next's hydration scripts. It
         * swaps the five summer strings synchronously during parsing, before
         * first paint. See SeasonScript.tsx for the full contract.
         */}
        <SeasonScript locale={locale} />
      </body>
    </html>
  );
}
