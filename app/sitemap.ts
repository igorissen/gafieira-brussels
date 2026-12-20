import type { MetadataRoute } from "next";

// `force-static` is required under `output: "export"` (#2/#10).
export const dynamic = "force-static";

// The three hreflang tags, identical on both entries (#10 §1): absolute,
// trailing-slash URLs, self-referencing and reciprocal.
const LANGUAGES = {
  "fr-BE": "https://gafieira.brussels/",
  en: "https://gafieira.brussels/en/",
  "x-default": "https://gafieira.brussels/",
} as const;

export default function sitemap(): MetadataRoute.Sitemap {
  // No lastModified / changeFrequency / priority (#10 §4): a build-date
  // lastModified is noise because every deploy would touch it.
  return [
    {
      url: "https://gafieira.brussels/",
      alternates: { languages: LANGUAGES },
    },
    {
      url: "https://gafieira.brussels/en/",
      alternates: { languages: LANGUAGES },
    },
  ];
}
