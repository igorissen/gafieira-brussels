"use client";

import { useEffect } from "react";

/**
 * The single reveal observer (#9). Runs after mount: every [data-reveal]
 * node fades in as it scrolls into view, then is unobserved. Reduced motion
 * or a missing IntersectionObserver reveals everything immediately. With
 * JavaScript off the `.js` marker never lands, so the hiding rule in
 * globals.css never applies and content stays visible.
 */
export function useReveal(): void {
  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      for (const element of elements) element.classList.add("is-revealed");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    for (const element of elements) observer.observe(element);
    return () => observer.disconnect();
  }, []);
}

/** Mounts the reveal observer; renders nothing. */
export function RevealProvider() {
  useReveal();
  return null;
}
