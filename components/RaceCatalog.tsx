"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import RaceCard from "./RaceCard";
import FilterSheet, { type TerrainBucket } from "./FilterSheet";
import type { RaceFrontmatter } from "@/lib/races";

/* ─── filter data ─────────────────────────────────────────────── */

const DISTANCE_OPTIONS = [5, 10, 21, 25, 42, 60, 90] as const;

const TERRAIN_OPTIONS: ReadonlyArray<{ value: TerrainBucket; label: string }> = [
  { value: "road", label: "Road" },
  { value: "trail", label: "Trail" },
];

/* Mirror of the carousel's terrain bucketing — the generated data only ever
   produces "Road" or "Trail", but we keep the same fuzzy matcher for safety. */
function classifyTerrain(terrain: string): TerrainBucket {
  const t = terrain.toLowerCase();
  if (t.includes("trail")) return "trail";
  return "road";
}

const BATCH = 24;

/* ─── lean dropdown (desktop filter bar) ──────────────────────── */

function Dropdown({
  label,
  summary,
  active,
  open,
  onToggle,
  children,
}: {
  label: string;
  summary: string;
  active: boolean;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex-shrink-0">
      <button
        type="button"
        onClick={onToggle}
        className={`flex items-center gap-2 px-5 py-3 rounded-full text-base font-semibold border transition-colors shadow-sm whitespace-nowrap ${active
          ? "bg-white text-brand-main border-white"
          : "bg-white/5 text-white hover:bg-white/10 border-white/20"
          }`}
      >
        <span>{label}{summary ? `: ${summary}` : ""}</span>
        <svg
          className={`w-4 h-4 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-2 z-[60] min-w-[15rem] bg-black/60 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl py-2">
          {children}
        </div>
      )}
    </div>
  );
}

/* ─── main component ───────────────────────────────────────────── */

type OpenPanel = "distance" | "terrain" | "date" | null;

export default function RaceCatalog({ races }: { races: RaceFrontmatter[] }) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [distances, setDistances] = useState<Set<number>>(new Set());
  const [terrains, setTerrains] = useState<Set<TerrainBucket>>(new Set());
  const [dateFrom, setDateFrom] = useState("");
  const [dateTill, setDateTill] = useState("");
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(BATCH);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  /* debounce the search box */
  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(query.trim().toLowerCase()), 180);
    return () => window.clearTimeout(id);
  }, [query]);

  function toggle<T>(set: Set<T>, setSet: (s: Set<T>) => void, val: T) {
    const next = new Set(set);
    if (next.has(val)) next.delete(val);
    else next.add(val);
    setSet(next);
  }

  function togglePanel(p: OpenPanel) {
    setOpenPanel((cur) => (cur === p ? null : p));
  }

  /* close dropdowns on outside click */
  useEffect(() => {
    function onDown(e: MouseEvent) {
      const el = e.target as HTMLElement;
      if (!el.closest("[data-filter-dropdown]")) setOpenPanel(null);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const filtered = useMemo(() => {
    const fromTs = dateFrom ? new Date(dateFrom).getTime() : null;
    const tillTs = dateTill ? new Date(dateTill).getTime() : null;

    return races.filter((r) => {
      if (debouncedQuery) {
        const hay = `${r.name} ${r.city} ${r.state ?? ""}`.toLowerCase();
        if (!hay.includes(debouncedQuery)) return false;
      }

      const matchesDistance =
        distances.size === 0 ||
        r.distances.some((d) => {
          if (distances.has(90) && d >= 90) return true;
          return distances.has(d);
        });
      if (!matchesDistance) return false;

      if (terrains.size > 0 && !terrains.has(classifyTerrain(r.terrain))) {
        return false;
      }

      const raceTs = new Date(r.date).getTime();
      if (fromTs !== null && raceTs < fromTs) return false;
      if (tillTs !== null && raceTs > tillTs) return false;

      return true;
    });
  }, [races, debouncedQuery, distances, terrains, dateFrom, dateTill]);

  /* Reset the lazy window whenever the result set changes — done during
     render (React's "adjust state on change" pattern) rather than in an
     effect, so the first batch is correct before paint. */
  const resetKey = `${debouncedQuery}|${[...distances].sort((a, b) => a - b).join(",")}|${[...terrains].sort().join(",")}|${dateFrom}|${dateTill}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    setVisibleCount(BATCH);
  }

  /* IntersectionObserver: grow the window as the sentinel nears the viewport */
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    if (visibleCount >= filtered.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((c) => Math.min(c + BATCH, filtered.length));
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [filtered.length, visibleCount]);

  const visible = filtered.slice(0, visibleCount);

  const totalActive =
    distances.size + terrains.size + (dateFrom ? 1 : 0) + (dateTill ? 1 : 0);

  function clearAll() {
    setDistances(new Set());
    setTerrains(new Set());
    setDateFrom("");
    setDateTill("");
    setOpenPanel(null);
  }

  const fmtShortDate = (d: string) =>
    d ? new Date(d).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" }) : "";

  return (
    <section className="relative z-20 min-h-screen w-full pt-20 lg:pt-24 pb-16 bg-[#0a1118]/95 border-t border-white/5">
      <div className="px-6 lg:px-12">
        {/* Heading + count */}
        <div className="mb-6">
          <h1 className="text-3xl lg:text-5xl font-bold tracking-tight text-white">
            Discover your next race
          </h1>
          <p className="text-white/60 mt-2 text-sm lg:text-base">
            {filtered.length === races.length
              ? `${races.length} races`
              : `${filtered.length} of ${races.length} races`}
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-4 max-w-xl">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by race, city or state…"
            className="w-full bg-white/5 border border-white/20 text-white placeholder-white/40 rounded-full pl-12 pr-4 py-3 text-base focus:outline-none focus:bg-white/10 focus:border-white/40 transition"
          />
        </div>

        {/* Desktop filter bar */}
        <div data-filter-dropdown className="hidden lg:flex items-center gap-2 flex-wrap mb-8">
          <Dropdown
            label="Distance"
            summary={distances.size === 0 ? "" : distances.size === 1 ? ([...distances][0] === 90 ? "90K+" : `${[...distances][0]}K`) : `${distances.size} selected`}
            active={distances.size > 0}
            open={openPanel === "distance"}
            onToggle={() => togglePanel("distance")}
          >
            {DISTANCE_OPTIONS.map((d) => (
              <button
                key={d}
                onClick={() => toggle(distances, setDistances, d)}
                className="w-full flex items-center gap-3 px-5 py-3 text-base text-white hover:bg-white/10 transition text-left"
              >
                <span className={`w-[18px] h-[18px] rounded flex-shrink-0 border transition-colors ${distances.has(d) ? "bg-brand-main border-brand-main" : "border-white/30"}`} />
                {d === 90 ? "90K+" : `${d}K`}
              </button>
            ))}
          </Dropdown>

          <Dropdown
            label="Terrain"
            summary={terrains.size === 0 ? "" : terrains.size === 1 ? (TERRAIN_OPTIONS.find((t) => terrains.has(t.value))?.label ?? "") : `${terrains.size} selected`}
            active={terrains.size > 0}
            open={openPanel === "terrain"}
            onToggle={() => togglePanel("terrain")}
          >
            {TERRAIN_OPTIONS.map((t) => (
              <button
                key={t.value}
                onClick={() => toggle(terrains, setTerrains, t.value)}
                className="w-full flex items-center gap-3 px-5 py-3 text-base text-white hover:bg-white/10 transition text-left"
              >
                <span className={`w-[18px] h-[18px] rounded flex-shrink-0 border transition-colors ${terrains.has(t.value) ? "bg-brand-main border-brand-main" : "border-white/30"}`} />
                {t.label}
              </button>
            ))}
          </Dropdown>

          <Dropdown
            label="Date"
            summary={dateFrom || dateTill ? `${fmtShortDate(dateFrom) || "…"} – ${fmtShortDate(dateTill) || "…"}` : ""}
            active={!!(dateFrom || dateTill)}
            open={openPanel === "date"}
            onToggle={() => togglePanel("date")}
          >
            <div className="p-5 min-w-[15rem]">
              <label className="block text-white/80 text-sm mb-1.5">From</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => { const v = e.target.value; setDateFrom(v); if (dateTill && v > dateTill) setDateTill(""); }}
                className="w-full bg-white/10 border border-white/20 text-white rounded-xl px-3 py-2.5 text-base focus:outline-none focus:bg-white/20 transition [color-scheme:dark] mb-3"
              />
              <label className="block text-white/80 text-sm mb-1.5">Till</label>
              <input
                type="date"
                value={dateTill}
                min={dateFrom || undefined}
                onChange={(e) => setDateTill(e.target.value)}
                className="w-full bg-white/10 border border-white/20 text-white rounded-xl px-3 py-2.5 text-base focus:outline-none focus:bg-white/20 transition [color-scheme:dark]"
              />
            </div>
          </Dropdown>

          {totalActive > 0 && (
            <button
              onClick={clearAll}
              className="text-white/60 hover:text-white text-base font-medium px-4 py-3 rounded-full border border-white/15 hover:border-white/40 transition-colors whitespace-nowrap"
            >
              Clear all ({totalActive})
            </button>
          )}
        </div>

        {/* Mobile filter trigger */}
        <div className="lg:hidden flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border transition-colors shadow-sm ${totalActive > 0 ? "bg-white text-brand-main border-white" : "bg-white/5 text-white border-white/20"}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            <span>Filters{totalActive > 0 ? ` · ${totalActive}` : ""}</span>
          </button>
          {totalActive > 0 && (
            <button type="button" onClick={clearAll} className="text-white/60 hover:text-white text-sm font-medium underline">
              Clear
            </button>
          )}
        </div>

        {/* Results grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <h3 className="text-2xl text-white font-semibold mb-2">No races found</h3>
            <p className="text-white/70">Try a different search or adjust your filters.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-6 justify-items-center">
              {visible.map((race) => (
                <RaceCard key={race.slug} race={race} />
              ))}
            </div>
            {/* sentinel — observed to lazily append the next batch */}
            {visibleCount < filtered.length && (
              <div ref={sentinelRef} className="h-20 flex items-center justify-center mt-4">
                <span className="text-white/40 text-sm">Loading more races…</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Mobile bottom-sheet filters (Location section hidden — all races are US) */}
      <FilterSheet
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        visibleCount={filtered.length}
        countries={new Set()}
        setCountries={() => { }}
        countryOptions={[]}
        distances={distances}
        setDistances={setDistances}
        distanceOptions={DISTANCE_OPTIONS}
        terrains={terrains}
        setTerrains={setTerrains}
        terrainOptions={TERRAIN_OPTIONS}
        dateFrom={dateFrom}
        dateTill={dateTill}
        setDateFrom={setDateFrom}
        setDateTill={setDateTill}
        clearAll={clearAll}
      />
    </section>
  );
}
