"use client";

import { useEffect, useState } from "react";
import type { Locale } from "../content/types";
import { Button } from "./Button";
import { LocaleLink } from "./LocaleLink";
import styles from "./SiteHeader.module.css";
import { Wordmark } from "./Wordmark";

export interface NavItem {
  readonly href: string;
  readonly label: string;
}

export interface SiteHeaderProps {
  readonly locale: Locale;
  readonly brandAriaLabel: string;
  readonly navAriaLabel: string;
  readonly menuAriaLabel: string;
  readonly items: readonly NavItem[];
  /** The regular variant of the seasonal `cta.header` slot (#6). */
  readonly ctaLabel: string;
  readonly toggleLabel: string;
  readonly toggleAriaLabel: string;
}

/**
 * The sticky header island (#9): scrolled state, mobile menu and scroll-spy.
 * All copy arrives as props from the server layout, so no dictionary module
 * is pulled into the client bundle. State lives in data attributes on the
 * header element (`data-scrolled`, `data-menu-open`), never on <body>.
 */
export function SiteHeader({
  locale,
  brandAriaLabel,
  navAriaLabel,
  menuAriaLabel,
  items,
  ctaLabel,
  toggleLabel,
  toggleAriaLabel,
}: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40 || menuOpen);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [menuOpen]);

  // Scroll-spy: aria-current="location" on the link of the section crossing
  // mid-viewport. No-ops until the section slices land (no main section[id]
  // exists yet); it needs no re-work when they do.
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main section[id]"),
    );
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>("[data-nav-link]"),
    );
    if (sections.length === 0 || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const link of links) {
            if (link.getAttribute("href") === `#${entry.target.id}`) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          }
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const toggleClassName =
    "inline-flex flex-none items-center rounded-full border border-[var(--hdr-border)] px-[0.85rem] py-[0.42rem] text-[0.8rem] font-semibold tracking-[0.08em] text-[var(--hdr-fg)] no-underline transition-[background-color,color] duration-150 hover:bg-[color-mix(in_oklch,var(--hdr-fg)_14%,transparent)] max-xs:px-[0.6rem] max-xs:py-[0.3rem] max-xs:text-[0.75rem]";

  return (
    <header
      className={styles.header}
      data-scrolled={scrolled ? "true" : "false"}
      data-menu-open={menuOpen ? "true" : "false"}
    >
      <div className="container-site flex min-h-[var(--spacing-header)] items-center gap-4 text-[var(--hdr-fg)] max-xs:gap-[0.75rem]">
        <a
          href="#accueil"
          aria-label={brandAriaLabel}
          className="flex flex-none items-center text-inherit no-underline"
        >
          <Wordmark className="text-[1.45rem] max-xs:text-[1.2rem]" />
        </a>
        <nav aria-label={navAriaLabel} className="ml-[1.25rem] max-lg:hidden">
          <ul className="flex gap-[1.5rem]">
            {items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  data-nav-link
                  className="border-b-2 border-transparent py-[0.35rem] text-[0.95rem] font-medium no-underline transition-[border-color,color] duration-200 hover:border-current"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex-1" />
        <LocaleLink
          locale={locale}
          label={toggleLabel}
          ariaLabel={toggleAriaLabel}
          className={toggleClassName}
        />
        <Button
          href="#contact"
          className="ml-[0.25rem] max-lg:hidden"
          data-seasonal="cta.header"
          suppressHydrationWarning
        >
          {ctaLabel}
        </Button>
        <button
          type="button"
          className={styles.burger}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuAriaLabel}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
      <div id="mobile-menu" className={styles.menu}>
        <div className="container-site grid gap-[0.25rem] pt-4 pb-[1.5rem]">
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={closeMenu}
              className="border-b border-line py-[0.8rem] text-[1.05rem] font-medium no-underline"
            >
              {item.label}
            </a>
          ))}
          <LocaleLink
            locale={locale}
            label={toggleLabel}
            ariaLabel={toggleAriaLabel}
            className={`${toggleClassName} mt-[0.9rem] justify-self-center`}
          />
          <Button
            href="#contact"
            onClick={closeMenu}
            className="mt-[0.9rem] w-full"
            data-seasonal="cta.header"
            suppressHydrationWarning
          >
            {ctaLabel}
          </Button>
        </div>
      </div>
    </header>
  );
}
