import type { Race } from "./races";

export const SITE_URL = "https://orka.run";

const COUNTRY_NAMES: Record<string, string> = {
  IN: "India",
  US: "United States",
  UK: "United Kingdom",
  AU: "Australia",
  NZ: "New Zealand",
};

export function raceUrl(slug: string) {
  return `${SITE_URL}/races/${slug}`;
}

export function buildItemListJsonLd(races: Race[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Find your race",
    itemListElement: races.map((r, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: raceUrl(r.frontmatter.slug),
      name: r.frontmatter.name,
    })),
  };
}

export function buildSportsEventJsonLd(race: Race) {
  const { frontmatter } = race;
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: frontmatter.name,
    startDate: frontmatter.date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    sport: "Running",
    location: {
      "@type": "Place",
      name: frontmatter.city,
      address: {
        "@type": "PostalAddress",
        addressLocality: frontmatter.city,
        addressCountry: frontmatter.country,
      },
    },
    organizer: {
      "@type": "Organization",
      name: "Orka Run",
      url: SITE_URL,
    },
    url: raceUrl(frontmatter.slug),
    description: frontmatter.seo?.description,
    offers: frontmatter.registrationUrl
      ? {
          "@type": "Offer",
          url: frontmatter.registrationUrl,
          availability: "https://schema.org/InStock",
        }
      : undefined,
  };
}

export function countryLabel(code: string) {
  return COUNTRY_NAMES[code] ?? code;
}
