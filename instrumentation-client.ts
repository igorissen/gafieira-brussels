// This file configures the initialization of Sentry on the client.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/
//
// The SDK itself is loaded lazily via sentry-client.ts (after the page `load`
// event) so it stays out of the initial JS bundle — see that file for why.
// Tradeoff: router-transition spans only start once the SDK has loaded.

import { getSentry, loadSentry } from "./sentry-client";

if (typeof window !== "undefined") {
  const start = () => void loadSentry();
  if (document.readyState === "complete") {
    start();
  } else {
    window.addEventListener("load", start, { once: true });
  }
}

export function onRouterTransitionStart(
  href: string,
  navigationType: string,
): void {
  // No-op until the SDK has loaded; transition spans begin after page load.
  getSentry()?.captureRouterTransitionStart(href, navigationType);
}
