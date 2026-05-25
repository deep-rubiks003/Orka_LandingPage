import Image from "next/image";
import Link from "next/link";
import type { RaceFrontmatter } from "@/lib/races";
import { countryLabel } from "@/lib/seo";

const FALLBACK_IMAGE = "/races/default.jpg";

export default function RaceCard({
  race,
  compact = false,
}: {
  race: RaceFrontmatter;
  compact?: boolean;
}) {
  const dateLabel = new Date(race.date).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const locationLabel = race.state ? `${race.city}, ${race.state}` : race.city;

  const imageSrc = race.heroImage || FALLBACK_IMAGE;

  return (
    <Link
      href={`/races/${race.slug}`}
      data-category={race.categories.join(" ")}
      data-country={race.country}
      className={`race-card relative ${compact ? "w-[210px]" : "w-[238px] sm:w-[272px]"
        } aspect-square flex-shrink-0 rounded-3xl overflow-hidden border border-white/10 hover:border-[#75abc3]/40 hover:shadow-[0_0_25px_rgba(117,171,195,0.22)] transition-all duration-300 group`}
    >
      {/* Full-Image Background */}
      <Image
        src={imageSrc}
        alt=""
        fill
        sizes="(min-width: 640px) 272px, 238px"
        className="object-cover scale-100 group-hover:scale-105 transition-transform duration-500 ease-out z-0"
      />
      {/* Soft gradient to keep text readable */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 z-[1]" />

      {/* Floating Top Country Badge */}
      <span className="absolute top-4 left-4 z-10 px-2.5 py-1 rounded-lg bg-black/45 backdrop-blur-md border border-white/15 text-[9px] font-bold text-white uppercase tracking-wider">
        {countryLabel(race.country)}
      </span>

      {/* Expanding Glassmorphic Bottom Details Tray */}
      <div
        className={`absolute bottom-0 left-0 w-full z-10 p-4 sm:p-5 bg-[#0a1118]/70 backdrop-blur-xl border-t border-white/10 group-hover:border-t-[#75abc3]/30 transition-all duration-300 overflow-hidden flex flex-col justify-between ${compact ? "h-[82px] group-hover:h-[125px]" : "h-[90px] group-hover:h-[138px]"
          }`}
      >
        {/* Permanent Top Row Info */}
        <div className="relative pr-9">
          <h3
            className="text-sm sm:text-base font-bold text-white mb-0.5 truncate drop-shadow"
            title={race.name}
          >
            {race.name}
          </h3>
          <p className="text-[10px] sm:text-xs text-white/70 truncate">
            {locationLabel} • {dateLabel}
          </p>

          {/* Interactive Arrow Button (Always visible, highlights on hover) */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/30 text-white/80 flex items-center justify-center text-xs font-bold group-hover:bg-[#75abc3] group-hover:text-white group-hover:border-transparent transition-all duration-300 shadow-sm flex-shrink-0">
            ↗
          </div>
        </div>

        {/* Expandable Info Row (Distance, Terrain - revealed on hover) */}
        <div className="relative flex items-center justify-start opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 delay-75 mt-3">
          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-0.5 rounded bg-[#75abc3]/15 border border-[#75abc3]/25 text-[9px] sm:text-[10px] font-bold text-[#75abc3] tracking-wide">
              {race.distances.map((d) => `${d}K`).join("/")}
            </span>
            <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] sm:text-[10px] font-bold text-white/75 capitalize">
              {race.terrain}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
