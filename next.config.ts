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

export default nextConfig;
