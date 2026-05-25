import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";

import BackButton from "@/components/BackButton";

import Header from "@/components/Header";
import EligibilityButton from "@/components/EligibilityButton";
import ShareButton from "@/components/ShareButton";
import {
  getAllRaceSlugs,
  getAllRaces,
  getRaceBySlug,
} from "@/lib/races";
import { buildSportsEventJsonLd, countryLabel, SITE_URL } from "@/lib/seo";

export function generateStaticParams() {
  return getAllRaceSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const race = getRaceBySlug(slug);
  if (!race) return {};
  const fm = race.frontmatter;
  const title =
    fm.seo?.title ?? `${fm.name} — Course, Distances & Training | Orka Run`;
  const description =
    fm.seo?.description ??
    `Everything about the ${fm.name}: course, distances (${fm.distances.join("/")}K), terrain (${fm.terrain}), and how to train for it.`;
  const url = `${SITE_URL}/races/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
    },
  };
}

export default async function RaceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const race = getRaceBySlug(slug);
  if (!race) notFound();

  const fm = race.frontmatter;
  const dateLabel = new Date(fm.date).toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const locationLabel = fm.state
    ? `${fm.city}, ${fm.state}`
    : `${fm.city}, ${countryLabel(fm.country)}`;

  // Prefer same-state races; fall back to same-country if too few.
  const others = getAllRaces().filter((r) => r.frontmatter.slug !== fm.slug);
  const sameState = fm.state
    ? others.filter((r) => r.frontmatter.state === fm.state)
    : [];
  const siblings = (sameState.length >= 3 ? sameState : others).slice(0, 3);

  const jsonLd = buildSportsEventJsonLd(race);

  return (
    <>
      <Header />
      <main className="h-screen w-full flex flex-col pt-14 lg:pt-16 px-6 lg:px-12 pb-6 text-white overflow-hidden box-border">
        <div className="w-full flex-1 flex flex-col min-h-0 bg-brand-bg/20 backdrop-blur-xl border border-white/15 rounded-3xl shadow-2xl p-5 sm:p-8 lg:p-8 mb-4">
          <div className="flex-shrink-0">
            <BackButton />
          </div>

          {/* Two-column layout for desktop, scrollable stacked view for mobile */}
          <div className="flex-1 flex flex-col lg:flex-row gap-6 lg:gap-10 min-h-0 mt-4 overflow-y-auto lg:overflow-y-visible">

            {/* Left Column: Basic Info & Stats */}
            <div className="flex flex-col gap-4 lg:w-[38%] flex-shrink-0">
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-2 leading-tight">
                  {fm.name}
                </h1>
                <p className="text-xs lg:text-sm text-white/80">
                  {locationLabel} • {dateLabel}
                </p>
              </div>

              {/* Share & Eligibility Actions */}
              <div className="flex items-center gap-3">
                <ShareButton title={fm.name} url={`/races/${slug}`} />
                <EligibilityButton />
              </div>

              {/* Stats Box */}
              <dl className="grid grid-cols-2 gap-4 bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                <div>
                  <dt className="text-[10px] uppercase text-white/60 tracking-wider mb-0.5">
                    Distances
                  </dt>
                  <dd className="text-sm lg:text-base font-semibold leading-tight">
                    {fm.distances.map((d) => `${d}K`).join(" / ")}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase text-white/60 tracking-wider mb-0.5">
                    Terrain
                  </dt>
                  <dd className="text-sm lg:text-base font-semibold leading-tight">{fm.terrain}</dd>
                </div>
                {fm.elevationGainM != null && (
                  <div>
                    <dt className="text-[10px] uppercase text-white/60 tracking-wider mb-0.5">
                      Elevation Gain
                    </dt>
                    <dd className="text-sm lg:text-base font-semibold leading-tight">{fm.elevationGainM} m</dd>
                  </div>
                )}
                <div>
                  <dt className="text-[10px] uppercase text-white/60 tracking-wider mb-0.5">
                    Location
                  </dt>
                  <dd className="text-sm lg:text-base font-semibold leading-tight">
                    {fm.state ? `${fm.city}, ${fm.state}` : countryLabel(fm.country)}
                  </dd>
                </div>
              </dl>

              {fm.registrationUrl && (
                <div>
                  <a
                    href={fm.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-brand-main text-white px-5 py-2.5 rounded-full text-xs lg:text-sm font-semibold hover:bg-white hover:text-brand-main transition"
                  >
                    Official Registration →
                  </a>
                </div>
              )}
            </div>

            {/* Right Column: Markdown details & Other races */}
            <div className="flex-1 flex flex-col min-h-0 gap-6 lg:border-l lg:border-white/10 lg:pl-10">

              {/* Description box (Scrollable internally on desktop) — only when prose exists */}
              {race.body.trim() && (
                <div className="flex-1 min-h-0 overflow-y-auto pr-2 custom-scrollbar">
                  <h3 className="text-[10px] uppercase text-white/60 tracking-wider mb-2 font-semibold">About the race</h3>
                  <article className="prose prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-h2:text-lg prose-h2:mt-4 prose-h2:mb-2 prose-p:text-white/80 prose-p:leading-relaxed text-xs sm:text-sm lg:text-base">
                    <ReactMarkdown>{race.body}</ReactMarkdown>
                  </article>
                </div>
              )}

              {/* Other races in the country */}
              {siblings.length > 0 && (
                <section className="flex-shrink-0 border-t border-white/10 pt-4">
                  <h2 className="text-[10px] font-bold text-white/60 uppercase tracking-wider mb-2">
                    Other races in {sameState.length >= 3 && fm.state ? fm.state : countryLabel(fm.country)}
                  </h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {siblings.map((s) => (
                      <li key={s.frontmatter.slug}>
                        <Link
                          href={`/races/${s.frontmatter.slug}`}
                          className="block bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 transition-colors"
                        >
                          <p className="font-semibold text-xs truncate">{s.frontmatter.name}</p>
                          <p className="text-[10px] text-white/60 mt-0.5">
                            {s.frontmatter.city} •{" "}
                            {s.frontmatter.distances
                              .map((d) => `${d}K`)
                              .join("/")}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

            </div>
          </div>
        </div>
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
