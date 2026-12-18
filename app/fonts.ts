import { Spectral, Work_Sans } from "next/font/google";

/*
 * `next/font` self-hosts both families at build time, so the prototype's
 * Google Fonts <link> tags disappear and nothing is fetched from a third
 * party at runtime.
 */
export const spectral = Spectral({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-spectral",
});

export const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-work-sans",
});

/*
 * Both route groups own their root <html>, so each imports this string rather
 * than re-declaring the fonts.
 */
export const fontVariables = `${spectral.variable} ${workSans.variable}`;
