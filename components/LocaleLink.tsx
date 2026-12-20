"use client";

import type { Locale } from "../content/types";

interface LocaleLinkProps {
  readonly locale: Locale;
  readonly label: string;
  readonly ariaLabel: string;
  readonly className?: string;
}

/**
 * The language toggle: one real link to the other locale. A plain <a> on
 * purpose — a full document load, because the seasonal pre-paint script only
 * runs on a document load (#6). The hash is never sent to the server, so it
 * is read at click time and appended to the href (#5).
 */
export function LocaleLink({
  locale,
  label,
  ariaLabel,
  className,
}: LocaleLinkProps) {
  const href = locale === "fr" ? "/en/" : "/";

  return (
    <a
      href={href}
      aria-label={ariaLabel}
      className={className}
      onClick={(event) => {
        event.currentTarget.href = href + window.location.hash;
      }}
    >
      {label}
    </a>
  );
}
