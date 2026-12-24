import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Render serves the exported files from `out/`; there is no Node runtime,
  // no middleware and no request-time work.
  output: "export",
  // Directory-style output (`en/index.html`) so Render serves `/en/` without
  // relying on `.html` extension resolution. Canonicals and links carry the
  // trailing slash to match.
  trailingSlash: true,
  // The media pipeline emits its own variants; the default loader would ship
  // `/_next/image` URLs that 404 on a static host.
  images: { unoptimized: true },
  experimental: {
    // Serve the bilingual app/global-not-found.tsx as 404.html. The flag is
    // still experimental on 16.5.3 and is what makes a single 404 possible
    // alongside the two locale root layouts.
    globalNotFound: true,
  },
};

export default withSentryConfig(nextConfig, {
  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/sourcemaps/uploading/bundler-plugin-options/

  org: "pandadev-xn",

  project: "gafieira-brussels",

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  tunnelRoute: "/monitoring",

  webpack: {
    // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
    // See the following for more information:
    // https://docs.sentry.io/product/crons/
    // https://vercel.com/docs/cron-jobs
    automaticVercelMonitors: true,

    // Tree-shaking options for reducing bundle size
    treeshake: {
      // Automatically tree-shake Sentry logger statements to reduce bundle size
      removeDebugLogging: true,
    },
  },
});
