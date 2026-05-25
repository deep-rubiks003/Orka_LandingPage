import type { MetadataRoute } from "next";
import { getAllRaces } from "@/lib/races";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const races = getAllRaces();
  const now = new Date();

  return [
    { url: `${SITE_URL}/`, lastModified: now, priority: 1.0 },
    { url: `${SITE_URL}/races`, lastModified: now, priority: 0.9 },
    ...races.map((r) => ({
      url: `${SITE_URL}/races/${r.frontmatter.slug}`,
      lastModified: new Date(r.frontmatter.date),
      priority: 0.8,
    })),
  ];
}
