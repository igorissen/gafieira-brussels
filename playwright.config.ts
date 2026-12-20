import { defineConfig, devices } from "@playwright/test";

/*
 * The browser gate (#11): the exported out/ only, served with compression by
 * scripts/serve-out.mjs — never next dev. Chromium at 1280×800 and WebKit at
 * iPhone 13; Firefox is skipped (the audience is phones, and WebKit is the
 * engine that bites). Any console.error, page error or hydration warning
 * fails a test; there are no visual snapshots — the design may move during
 * the port. The smoke starts with the shell and grows with each slice (#14).
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node scripts/serve-out.mjs",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: "webkit-iPhone",
      use: { ...devices["iPhone 13"] },
    },
  ],
});
