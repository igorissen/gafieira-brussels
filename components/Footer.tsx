import { getDictionary } from "../content/dictionary";
import type { Locale } from "../content/types";
import { Wordmark } from "./Wordmark";

/**
 * The navy footer band. The © year is build-time, not copy (#7/#10): the
 * static export evaluates this once per deploy.
 */
export function Footer({ locale }: { readonly locale: Locale }) {
  const { footer } = getDictionary(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy text-cream">
      <div className="container-site flex flex-col items-center gap-[1.1rem] pt-[3.2rem] pb-[2.6rem] text-center">
        <Wordmark className="text-[1.7rem]" data-reveal />
        <p className="m-0 text-[0.92rem] text-[oklch(0.9495_0.014_88.68_/_0.78)]">
          © {year} {footer.tagline}
        </p>
      </div>
    </footer>
  );
}
