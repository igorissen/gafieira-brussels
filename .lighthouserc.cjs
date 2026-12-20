/*
 * The Lighthouse gate (#11, wired in the verification slice #26): runs against
 * the static export in out/ on LHCI's own server, which compresses like Render
 * does. Three runs per route, aggregated by MEDIAN — the default "optimistic"
 * aggregation would pass when any single run clears the floor, which is not the
 * gate #11 specified. Blocking floors, per #11: performance >= 0.90,
 * accessibility / best-practices / SEO >= 0.95. Lighthouse's default mobile
 * emulation, matching the prototype baseline the floors were set from.
 *
 * Chrome is Playwright's pinned chromium, passed as CHROME_PATH (set in CI and
 * locally via `node -p 'require("playwright-core").chromium.executablePath()'`),
 * so the browser this gate measures is the browser the e2e gate pins.
 *
 * Reports land in ./.lighthouseci (gitignored) as evidence; nothing is
 * uploaded to a public target.
 */
module.exports = {
  ci: {
    collect: {
      staticDistDir: "./out",
      url: ["http://localhost/", "http://localhost/en/"],
      numberOfRuns: 3,
    },
    assert: {
      aggregationMethod: "median",
      assertions: {
        "categories:performance": ["error", { minScore: 0.9 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 0.95 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: "./.lighthouseci",
    },
  },
};
