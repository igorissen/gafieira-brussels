import { defineConfig } from "vitest/config";

// Keep Vitest on the colocated unit and render tests; the Playwright specs
// in tests/ are the browser gate and must not run under Vitest (#11).
export default defineConfig({
  test: {
    include: ["{app,components,content,lib}/**/*.test.{ts,tsx}"],
  },
});
