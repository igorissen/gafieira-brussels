import { getDictionary } from "../content/dictionary";
import {
  COURSE_INSTANCES,
  ORGANIZATION,
  PLACES,
  SITE_URL,
  placeIdOf,
} from "../content/seo";
import type { Locale } from "../content/types";

/**
 * One JSON-LD @graph per locale (#10 §5): EducationalOrganization + two
 * Places + one Course with two CourseInstances. The @ids are stable and
 * shared across locales; locale-varying strings come from the dictionary,
 * never from this component.
 */
export function JsonLd({ locale }: { readonly locale: Locale }) {
  const { meta } = getDictionary(locale);
  const inLanguage = locale === "fr" ? "fr-BE" : "en";

  const graph = [
    {
      "@type": "EducationalOrganization",
      "@id": ORGANIZATION["@id"],
      name: ORGANIZATION.name,
      url: ORGANIZATION.url,
      email: ORGANIZATION.email,
      image: ORGANIZATION.image,
      areaServed: { "@type": "City", name: meta.areaServedName },
      location: PLACES.map((place) => ({ "@id": place["@id"] })),
    },
    ...PLACES.map((place) => ({
      "@type": "Place",
      "@id": place["@id"],
      name: place.name,
      address: { "@type": "PostalAddress", ...place.address },
    })),
    {
      "@type": "Course",
      "@id": `${SITE_URL}#course`,
      name: meta.courseName,
      description: meta.courseDescription,
      image: ORGANIZATION.image,
      provider: { "@id": ORGANIZATION["@id"] },
      inLanguage,
      availableLanguage: ["fr", "en"],
      hasCourseInstance: COURSE_INSTANCES.map((instance) => ({
        "@type": "CourseInstance",
        name: instance.name,
        courseMode: "Onsite",
        location: { "@id": placeIdOf(instance.venue) },
        startDate: instance.startDate,
        ...(instance.endDate ? { endDate: instance.endDate } : {}),
      })),
    },
  ];

  // Escape "<" so no string can break out of the script element.
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
