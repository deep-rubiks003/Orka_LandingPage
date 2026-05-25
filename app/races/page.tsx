import type { Metadata } from "next";
import Header from "@/components/Header";
import RaceCatalog from "@/components/RaceCatalog";
import { getAllRaces } from "@/lib/races";
import { buildItemListJsonLd, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Find Your Race — Marathons, Halfs & Trails",
  description:
    "Browse marathons, half marathons, and trail races across India, US, UK, Australia and New Zealand. Filter by distance, terrain and country.",
  alternates: { canonical: `${SITE_URL}/races` },
  openGraph: {
    title: "Find Your Race — Marathons, Halfs & Trails | Orka Run",
    description:
      "Browse marathons, half marathons, and trail races across India, US, UK, Australia and New Zealand.",
    url: `${SITE_URL}/races`,
  },
};

export default function RacesPage() {
  const races = getAllRaces();
  const frontmatters = races.map((r) => r.frontmatter);
  const itemList = buildItemListJsonLd(races);

  return (
    <>
      <Header />
      <main>
        <RaceCatalog races={frontmatters} />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />
    </>
  );
}
