import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import RaceCarousel from "@/components/RaceCarousel";
import { getFeaturedRaces } from "@/lib/races";
import { buildItemListJsonLd } from "@/lib/seo";

export default function Home() {
  const races = getFeaturedRaces(25);
  const frontmatters = races.map((r) => r.frontmatter);
  const itemList = buildItemListJsonLd(races);

  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <RaceCarousel races={frontmatters} />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />
    </>
  );
}
