import Link from "next/link";
import type { RaceFrontmatter } from "@/lib/races";
import { countryLabel } from "@/lib/seo";

const CATEGORY_LABEL: Record<string, string> = {
  marathon: "Marathon",
  half: "Half Marathon",
  trail: "Trail",
};

export default function RaceCard({
  race,
  compact = false,
}: {
  race: RaceFrontmatter;
  compact?: boolean;
}) {
  const date = new Date(race.date);
  const month = date.toLocaleDateString("en-US", { timeZone: "UTC", month: "short" });
  const day = date.toLocaleDateString("en-US", { timeZone: "UTC", day: "numeric" });
  const year = date.toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric" });

  const locationLabel = race.state ? `${race.city}, ${race.state}` : race.city;

  const category = race.categories[0]
    ? CATEGORY_LABEL[race.categories[0]] ?? "Race"
    : "Race";

  return (
    <Link
      href={`/races/${race.slug}`}
      data-race-card
      data-category={race.categories.join(" ")}
      data-country={race.country}
      className={`race-card group relative flex flex-col justify-between overflow-hidden rounded-3xl p-5 ${
        compact ? "w-[210px]" : "w-[238px] sm:w-[272px]"
      } aspect-square flex-shrink-0 border border-white/10 bg-[#16273b] hover:border-[#75abc3]/50 hover:bg-[#1a2f47] hover:shadow-[0_0_30px_rgba(117,171,195,0.2)] transition-all duration-300`}
    >
      {/* Brand glow that brightens on hover */}
      <div
        className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#75abc3]/15 blur-3xl opacity-60 group-hover:opacity-100 transition-opacity duration-500"
        aria-hidden
      />

      {/* Top row: category + country */}
      <div className="relative flex items-start justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#75abc3]">
          {category}
        </span>
        <span className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-white/80">
          {countryLabel(race.country)}
        </span>
      </div>

      {/* Race name — the hero */}
      <div className="relative">
        <h3
          className={`font-rajdhani font-bold leading-[1.05] tracking-tight text-white line-clamp-4 ${
            compact ? "text-2xl" : "text-2xl sm:text-3xl"
          }`}
          title={race.name}
        >
          {race.name}
        </h3>
        <p className="mt-2 truncate text-xs text-white/60">{locationLabel}</p>
      </div>

      {/* Bottom: distances + date + arrow */}
      <div className="relative flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            {race.distances.map((d) => (
              <span
                key={d}
                className="rounded-md bg-[#75abc3]/15 border border-[#75abc3]/25 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#75abc3]"
              >
                {d}K
              </span>
            ))}
          </div>
          <p className="mt-2 text-[11px] font-semibold">
            <span className="text-white/85">{month} {day}</span>
            <span className="text-white/40">, {year}</span>
          </p>
        </div>
        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-white/25 text-sm font-bold text-white/80 transition-all duration-300 group-hover:border-transparent group-hover:bg-[#75abc3] group-hover:text-white">
          ↗
        </span>
      </div>
    </Link>
  );
}
