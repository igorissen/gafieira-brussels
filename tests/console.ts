import type { Page } from "@playwright/test";

/*
 * The clean-console gate's collector (#11): any console.error, page error
 * or React hydration warning fails the test that saw it.
 *
 * One narrow exclusion, flagged in #20's resolution: macOS WebKit logs
 * four browser-internal errors for the native <video controls> shadow UI
 * ("Button failed to load, iconName = …-placard … src = blob:…"). The live
 * prototype emits the same four on https://gafieira.brussels, so they are
 * browser-chrome noise inherent to the design's native controls, not page
 * errors. Everything else — including any other WebKit or Chromium
 * console.error — still fails the gate.
 */
export function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const text = message.text();
    if (
      /Button failed to load, iconName = \S*placard.*src = blob:/.test(text)
    ) {
      return;
    }
    errors.push(text);
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  return errors;
}
