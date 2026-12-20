import type { MetadataRoute } from "next";

// `force-static` is required under `output: "export"` (#2/#10).
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://gafieira.brussels/sitemap.xml",
  };
}
