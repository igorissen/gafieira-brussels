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

const locale = "en" as const;
const dict = getDictionary(locale);

// The full metadata surface (#10), English route: self-canonical /en/ with
// the trailing slash, og:locale en_GB with fr_BE as the alternate.
export const metadata: Metadata = {
  metadataBase: new URL("https://gafieira.brussels"),
  title: dict.meta.title,
  description: dict.meta.description,
  alternates: {
    canonical: "/en/",
    languages: {
      "fr-BE": "/",
      en: "/en/",
      "x-default": "/",
    },
  },
  openGraph: {
    type: "website",
    siteName: "Gafieira Brussels",
    url: "/en/",
    title: dict.meta.title,
    description: dict.meta.description,
    locale: "en_GB",
    alternateLocale: ["fr_BE"],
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

export default function EnglishRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body>
        {/* See the FR layout for why this is a plain inline script. */}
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
        {/* See the FR layout for why this is last in <body>. */}
        <SeasonScript locale={locale} />
      </body>
    </html>
  );
}
