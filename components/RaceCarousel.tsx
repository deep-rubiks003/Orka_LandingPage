"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import RaceCard from "./RaceCard";
import BrandMarquee from "./BrandMarquee";
import FilterSheet from "./FilterSheet";
import type { RaceFrontmatter } from "@/lib/races";

/* ─── filter data ─────────────────────────────────────────────── */

const COUNTRY_OPTIONS = [
  { value: "IN", label: "India" },
  { value: "US", label: "USA" },
  { value: "UK", label: "UK" },
  { value: "AU", label: "Australia" },
  { value: "NZ", label: "New Zealand" },
] as const;

const DISTANCE_OPTIONS = [5, 10, 21, 25, 42, 60, 90] as const;

const TERRAIN_OPTIONS = [
  { value: "road", label: "Road" },
  { value: "trail", label: "Trail" },
  { value: "mixed", label: "Mixed" },
] as const;

type TerrainBucket = (typeof TERRAIN_OPTIONS)[number]["value"];

function classifyTerrain(terrain: string): TerrainBucket {
  const t = terrain.toLowerCase();
  if (
    t.includes("trail") || t.includes("forest") || t.includes("mountain") ||
    t.includes("altitude") || t.includes("elevation") || t.includes("hills") ||
    t.includes("extreme")
  ) return "trail";
  if (
    t.includes("urban") || t.includes("flat") || t.includes("coastal city") ||
    t.includes("flyover") || t.includes("riverside") || t.includes("humid")
  ) return "road";
  return "mixed";
}

/* ─── generic dropdown ─────────────────────────────────────────── */

interface DropdownProps {
  label: string;
  summary: string;
  active: boolean;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function Dropdown({ label, summary, active, open, onToggle, children }: DropdownProps) {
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

/* ─── date-range dropdown ──────────────────────────────────────── */

interface DateDropdownProps {
  dateFrom: string;
  dateTill: string;
  onFrom: (v: string) => void;
  onTill: (v: string) => void;
  open: boolean;
  onToggle: () => void;
}

function DateDropdown({ dateFrom, dateTill, onFrom, onTill, open, onToggle }: DateDropdownProps) {
  const hasDate = dateFrom || dateTill;

  function summary() {
    if (!dateFrom && !dateTill) return "";
    const fmt = (d: string) =>
      d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "…";
    return `${fmt(dateFrom)} – ${fmt(dateTill)}`;
  }

  return (
    <div className="relative flex-shrink-0">
      <button
        type="button"
        onClick={onToggle}
        className={`flex items-center gap-2 px-5 py-3 rounded-full text-base font-semibold border transition-colors shadow-sm whitespace-nowrap ${hasDate
          ? "bg-white text-brand-main border-white"
          : "bg-white/5 text-white hover:bg-white/10 border-white/20"
          }`}
      >
        <svg className="w-[18px] h-[18px] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span>{hasDate ? summary() : "Date"}</span>
        <svg
          className={`w-4 h-4 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-2 z-[60] bg-black/60 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl p-5 min-w-[15rem]">
          <p className="text-white/60 text-sm font-semibold uppercase tracking-wider mb-3">Date range</p>
          <label className="block text-white/80 text-sm mb-1.5">From</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => onFrom(e.target.value)}
            className="w-full bg-white/10 border border-white/20 text-white rounded-xl px-3 py-2.5 text-base focus:outline-none focus:bg-white/20 transition [color-scheme:dark] mb-3"
          />
          <label className="block text-white/80 text-sm mb-1.5">Till</label>
          <input
            type="date"
            value={dateTill}
            min={dateFrom || undefined}
            onChange={(e) => onTill(e.target.value)}
            className="w-full bg-white/10 border border-white/20 text-white rounded-xl px-3 py-2.5 text-base focus:outline-none focus:bg-white/20 transition [color-scheme:dark] mb-3"
          />
          {(dateFrom || dateTill) && (
            <button
              onClick={() => { onFrom(""); onTill(""); }}
              className="text-white/60 hover:text-white text-sm underline"
            >
              Clear dates
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── main component ───────────────────────────────────────────── */

type OpenPanel = "country" | "distance" | "terrain" | "date" | null;

export default function RaceCarousel({ races }: { races: RaceFrontmatter[] }) {
  const pathname = usePathname();
  const [countries, setCountries] = useState<Set<string>>(new Set());
  const [distances, setDistances] = useState<Set<number>>(new Set());
  const [terrains, setTerrains] = useState<Set<TerrainBucket>>(new Set());
  const [dateFrom, setDateFrom] = useState("");
  const [dateTill, setDateTill] = useState("");
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [searchMode, setSearchMode] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [allRaces, setAllRaces] = useState<RaceFrontmatter[]>(races);

  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const scrollTriggerRef = useRef<typeof import("gsap/ScrollTrigger").ScrollTrigger | null>(null);

  // Sync initial server-side races prop
  useEffect(() => {
    if (allRaces.length <= races.length) {
      setAllRaces(races);
    }
  }, [races, allRaces.length]);

  const totalActive =
    countries.size + distances.size + terrains.size +
    (dateFrom ? 1 : 0) + (dateTill ? 1 : 0);

  // Fetch complete database for search on-demand
  useEffect(() => {
    if ((searchMode || totalActive > 0) && allRaces.length <= races.length) {
      fetch("/races-search.json")
        .then((res) => res.json())
        .then((data) => {
          setAllRaces(data);
        })
        .catch((err) => console.error("Failed to load search index:", err));
    }
  }, [searchMode, totalActive, races.length, allRaces.length]);

  function toggle<T>(set: Set<T>, setSet: (s: Set<T>) => void, val: T) {
    const next = new Set(set);
    if (next.has(val)) {
      next.delete(val);
    } else {
      next.add(val);
    }
    setSet(next);
  }

  function togglePanel(p: OpenPanel) {
    setOpenPanel((cur) => (cur === p ? null : p));
  }

  /* close dropdowns when clicking outside */
  useEffect(() => {
    function onDown(e: MouseEvent) {
      const el = e.target as HTMLElement;
      if (!el.closest("[data-filter-dropdown]")) setOpenPanel(null);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const visibleRaces = useMemo(() => {
    const fromTs = dateFrom ? new Date(dateFrom).getTime() : null;
    const tillTs = dateTill ? new Date(dateTill).getTime() : null;
    const totalActiveFilters = countries.size + distances.size + terrains.size + (dateFrom ? 1 : 0) + (dateTill ? 1 : 0);

    const filtered = allRaces.filter((r) => {
      if (searchMode && searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const hay = `${r.name} ${r.city} ${r.state ?? ""} ${r.country}`.toLowerCase();
        return hay.includes(query);
      }

      const matchesCountry = countries.size === 0 || countries.has(r.country);

      const matchesDistance =
        distances.size === 0 ||
        r.distances.some((d) => {
          if (distances.has(90) && d >= 90) return true;
          return distances.has(d);
        });

      const matchesTerrain =
        terrains.size === 0 || terrains.has(classifyTerrain(r.terrain));

      const raceTs = new Date(r.date).getTime();
      const matchesFrom = fromTs === null || raceTs >= fromTs;
      const matchesTill = tillTs === null || raceTs <= tillTs;

      return matchesCountry && matchesDistance && matchesTerrain && matchesFrom && matchesTill;
    });

    if (!searchMode && !searchQuery.trim() && totalActiveFilters === 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tenDaysFromNow = new Date(today);
      tenDaysFromNow.setDate(tenDaysFromNow.getDate() + 10);

      const todayTs = today.getTime();
      const tenDaysTs = tenDaysFromNow.getTime();

      const next10DaysRaces = filtered.filter((r) => {
        const ts = new Date(r.date).getTime();
        return ts >= todayTs && ts <= tenDaysTs;
      });

      next10DaysRaces.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      // Select 10 races. To keep it deterministic but seemingly random if there are many, we can just slice.
      // Or simply slice the closest 10.
      return next10DaysRaces.slice(0, 10);
    }

    return filtered;
  }, [allRaces, countries, distances, terrains, dateFrom, dateTill, searchMode, searchQuery]);

  function clearAll() {
    setCountries(new Set());
    setDistances(new Set());
    setTerrains(new Set());
    setDateFrom("");
    setDateTill("");
    setOpenPanel(null);
    setSearchMode(false);
    setSearchInput("");
    setSearchQuery("");
  }

  /* ── GSAP (desktop only) ── */
  useEffect(() => {
    if (!sectionRef.current || !gridRef.current) return;
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return; // skip on mobile/tablet
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      const gsapMod = await import("gsap");
      const stMod = await import("gsap/ScrollTrigger");
      if (cancelled) return;

      const gsap = gsapMod.gsap ?? gsapMod.default;
      const ScrollTrigger = stMod.ScrollTrigger ?? stMod.default;
      gsap.registerPlugin(ScrollTrigger);
      scrollTriggerRef.current = ScrollTrigger;

      ctx = gsap.context(() => {
        const grid = gridRef.current!;
        function getScrollAmount() {
          const padding = 128;
          const amount = grid.scrollWidth - window.innerWidth + padding;
          return amount > 0 ? -amount : 0;
        }

        gsap.from(".dashboard-header", {
          scrollTrigger: { trigger: sectionRef.current!, start: "top 60%" },
          y: 40, opacity: 0, duration: 0.7, ease: "power3.out",
        });

        // (On /races there's no hero — header stays visible.)

        if (document.getElementById("secondary-site-header")) {
          gsap.fromTo(
            "#secondary-site-header",
            { autoAlpha: 0 },
            {
              autoAlpha: 1, ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current!, start: "top 50%", end: "top 5%", scrub: true,
              },
            },
          );
        }

        gsap.to(grid, {
          x: getScrollAmount, ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current!, start: "top top",
            end: () => `+=${grid.scrollWidth}`,
            pin: true, scrub: 0.1, invalidateOnRefresh: true,
          },
        });

        ScrollTrigger.create({
          trigger: sectionRef.current!, start: "top 50%",
          onEnter: () => history.replaceState(null, "", "#races-section"),
          onLeaveBack: () => history.replaceState(null, "", " "),
        });
      }, sectionRef);
    })();

    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  /* When filter results change, just recompute trigger positions —
     don't tear down and re-create the GSAP context (that was leaving
     #site-header stuck at autoAlpha:0 when scrolling back to top). */
  useEffect(() => {
    const id = window.setTimeout(() => {
      scrollTriggerRef.current?.refresh();
    }, 50);
    return () => window.clearTimeout(id);
  }, [visibleRaces.length]);

  /* ── helpers for active-chip removal on mobile ── */
  function removeCountry(v: string) {
    const next = new Set(countries); next.delete(v); setCountries(next);
  }
  function removeDistance(v: number) {
    const next = new Set(distances); next.delete(v); setDistances(next);
  }
  function removeTerrain(v: TerrainBucket) {
    const next = new Set(terrains); next.delete(v); setTerrains(next);
  }

  const fmtShortDate = (d: string) =>
    d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";

  /* ── render ── */
  return (
    <section
      id="races-section"
      ref={sectionRef}
      className="relative z-20 min-h-screen h-screen w-full pt-14 lg:pt-16 bg-[#0d1520] flex flex-col rounded-none shadow-[0_-30px_80px_rgba(0,0,0,0.35)] overflow-hidden lg:overflow-visible border-t border-white/5"
    >
      {/* Secondary Header mimicking main site header when pinned */}
      <div id="secondary-site-header" className="absolute top-0 left-0 w-full z-50 px-6 lg:px-12 py-3 lg:py-4 flex items-center justify-between opacity-0 invisible pointer-events-none">
        <div className="flex-1 flex items-center pointer-events-auto leading-none">
            <Link
              href="/"
              className="text-white hover:scale-[1.03] active:scale-[0.97] transition-all flex items-center gap-2"
              aria-label="Orka Run Home"
            >
              <span className="font-rajdhani text-lg lg:text-xl font-bold tracking-wider uppercase text-white leading-none">
                Orka Run
              </span>
              <Image
                src="/logo.png"
                alt="Orka Run Logo"
                width={48}
                height={48}
                className="h-10 w-10 lg:h-12 lg:w-12 object-contain"
              />
            </Link>
          </div>
          <nav className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-8 text-lg font-medium text-white pointer-events-auto leading-none">
            <Link href="/" className="group/home relative hover:text-white transition-colors flex items-center gap-1 z-10">
              {/* Small circular hue on hover */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60px] h-[60px] bg-[#75abc3] rounded-full blur-[20px] opacity-0 group-hover/home:opacity-50 transition-opacity duration-400 pointer-events-none" />
              <span className="relative z-10">Home</span>
            </Link>
          </nav>
          <div className="flex-1 hidden lg:flex justify-end pointer-events-auto">
            <button className="bg-white text-brand-main px-5 py-2 rounded-full text-sm font-semibold hover:bg-brand-main hover:text-white transition shadow-lg flex items-center gap-2 border border-transparent">
              Get App
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </button>
          </div>
        </div>
      {/* ─── DESKTOP TREE (≥ lg) ─────────────────────────────── */}
      <div className="hidden lg:flex lg:flex-col lg:flex-1 lg:w-full">
        <div className="dashboard-header mb-0 flex-shrink-0 w-full relative z-[55] px-6 lg:px-12">
          {/* Row 1 — heading + CTA — same left/right edges as site header logo/button */}
          <div className="w-full mb-5 flex items-center justify-between gap-6">
            <h2 className="text-5xl font-bold tracking-tight leading-tight text-white text-left">
              Discover your next race
            </h2>
          </div>

          {/* Row 2 — filter dropdowns (single line) */}
          <div
            data-filter-dropdown
            className="flex items-center gap-2 w-full flex-wrap min-h-[48px]"
          >
            {/* Search Icon / Toggle */}
            {!searchMode && (
              <button
                onClick={() => {
                  setSearchMode(true);
                  setOpenPanel(null);
                }}
                className="flex items-center justify-center w-12 h-12 rounded-full border transition-colors shadow-sm flex-shrink-0 bg-white/5 text-white hover:bg-white/10 border-white/20"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            )}

            {searchMode ? (
              <form
                className="flex-1 flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSearchQuery(searchInput);
                }}
              >
                <input
                  type="text"
                  placeholder="Search marathons..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full max-w-md bg-white/10 border border-white/20 text-white rounded-full px-5 py-3 text-base focus:outline-none focus:bg-white/20 focus:border-white/40 transition placeholder:text-white/40"
                  autoFocus
                />
                <button
                  type="submit"
                  className="bg-brand-main text-white px-5 py-3 rounded-full text-base font-semibold hover:bg-white hover:text-brand-main transition shadow-lg"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchMode(false);
                    setSearchInput("");
                    setSearchQuery("");
                  }}
                  className="text-white/60 hover:text-white px-3 py-3 text-sm font-medium underline"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <>
                {/* Country */}
                <Dropdown
                  label="Location"
                  summary={
                    countries.size === 0 ? "" :
                      countries.size === 1
                        ? (COUNTRY_OPTIONS.find((c) => countries.has(c.value))?.label ?? "")
                        : `${countries.size} selected`
                  }
                  active={countries.size > 0}
                  open={openPanel === "country"}
                  onToggle={() => togglePanel("country")}
                >
                  {COUNTRY_OPTIONS.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => toggle(countries, setCountries, c.value)}
                      className="w-full flex items-center gap-3 px-5 py-3 text-base text-white hover:bg-white/10 transition text-left"
                    >
                      <span
                        className={`w-[18px] h-[18px] rounded flex-shrink-0 border transition-colors ${countries.has(c.value) ? "bg-brand-main border-brand-main" : "border-white/30"
                          }`}
                      />
                      {c.label}
                    </button>
                  ))}
                </Dropdown>

                {/* Distance */}
                <Dropdown
                  label="Distance"
                  summary={
                    distances.size === 0 ? "" :
                      distances.size === 1
                        ? `${[...distances][0] === 90 ? "90K+" : `${[...distances][0]}K`}`
                        : `${distances.size} selected`
                  }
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
                      <span
                        className={`w-[18px] h-[18px] rounded flex-shrink-0 border transition-colors ${distances.has(d) ? "bg-brand-main border-brand-main" : "border-white/30"
                          }`}
                      />
                      {d === 90 ? "90K+" : `${d}K`}
                    </button>
                  ))}
                </Dropdown>

                {/* Terrain */}
                <Dropdown
                  label="Terrain"
                  summary={
                    terrains.size === 0 ? "" :
                      terrains.size === 1
                        ? (TERRAIN_OPTIONS.find((t) => terrains.has(t.value))?.label ?? "")
                        : `${terrains.size} selected`
                  }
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
                      <span
                        className={`w-[18px] h-[18px] rounded flex-shrink-0 border transition-colors ${terrains.has(t.value) ? "bg-brand-main border-brand-main" : "border-white/30"
                          }`}
                      />
                      {t.label}
                    </button>
                  ))}
                </Dropdown>

                {/* Date */}
                <DateDropdown
                  dateFrom={dateFrom}
                  dateTill={dateTill}
                  onFrom={(v) => { setDateFrom(v); if (dateTill && v > dateTill) setDateTill(""); }}
                  onTill={setDateTill}
                  open={openPanel === "date"}
                  onToggle={() => togglePanel("date")}
                />

                {/* Clear all */}
                {totalActive > 0 && (
                  <button
                    onClick={clearAll}
                    className="text-white/60 hover:text-white text-base font-medium px-4 py-3 rounded-full border border-white/15 hover:border-white/40 transition-colors whitespace-nowrap flex-shrink-0"
                  >
                    Clear all ({totalActive})
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {visibleRaces.length === 0 ? (
          <div className="text-center py-20 flex-grow px-6 lg:px-12">
            <h3 className="text-2xl text-white font-semibold mb-2">No races found</h3>
            <p className="text-white/80">Try adjusting your filters.</p>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="dashboard-grid relative z-0 flex items-center gap-6 w-max flex-nowrap flex-grow pb-2 -mt-6 pl-6 lg:pl-12"
          >
            {visibleRaces.map((race) => (
              <RaceCard key={race.slug} race={race} />
            ))}
          </div>
        )}
      </div>
      {/* ─── END DESKTOP TREE ─────────────────────────────── */}

      {/* ─── MOBILE TREE (< lg) ───────────────────────────── */}
      <div className="lg:hidden flex flex-col flex-grow w-full pb-2 min-h-0">
        {/* Heading */}
        <div className="px-6 mb-3">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-white">
            Discover
          </h2>
        </div>

        {/* Filters pill + clear */}
        <div className="px-6 mb-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border transition-colors shadow-sm ${totalActive > 0
              ? "bg-white text-brand-main border-white"
              : "bg-white/5 text-white border-white/20"
              }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            <span>Filters{totalActive > 0 ? ` · ${totalActive}` : ""}</span>
          </button>
          {totalActive > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-white/60 hover:text-white text-sm font-medium underline"
            >
              Clear
            </button>
          )}
        </div>

        {/* Active filter chips (horizontally scrollable) */}
        {totalActive > 0 && (
          <div className="overflow-x-auto scrollbar-hide flex gap-2 px-6 pb-3 -mx-px">
            {[...countries].map((c) => {
              const label = COUNTRY_OPTIONS.find((o) => o.value === c)?.label ?? c;
              return (
                <ActiveChip key={`c-${c}`} label={label} onRemove={() => removeCountry(c)} />
              );
            })}
            {[...distances].map((d) => (
              <ActiveChip
                key={`d-${d}`}
                label={d === 90 ? "90K+" : `${d}K`}
                onRemove={() => removeDistance(d)}
              />
            ))}
            {[...terrains].map((t) => {
              const label = TERRAIN_OPTIONS.find((o) => o.value === t)?.label ?? t;
              return (
                <ActiveChip key={`t-${t}`} label={label} onRemove={() => removeTerrain(t)} />
              );
            })}
            {(dateFrom || dateTill) && (
              <ActiveChip
                label={`${fmtShortDate(dateFrom) || "…"} – ${fmtShortDate(dateTill) || "…"}`}
                onRemove={() => { setDateFrom(""); setDateTill(""); }}
              />
            )}
          </div>
        )}

        {/* Card row — native horizontal scroll with snap */}
        {visibleRaces.length === 0 ? (
          <div className="text-center py-16 px-6">
            <h3 className="text-xl text-white font-semibold mb-1">No races found</h3>
            <p className="text-white/70 text-sm">Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-hide snap-x snap-mandatory flex gap-4 px-6 pb-4 pt-2 scroll-px-6 flex-grow items-center min-h-0">
            {visibleRaces.map((race) => (
              <div key={race.slug} className="snap-start shrink-0">
                <RaceCard race={race} compact />
              </div>
            ))}
          </div>
        )}
      </div>
      {/* ─── END MOBILE TREE ─────────────────────────────── */}

      <BrandMarquee />

      {/* Bottom-sheet filter UI for mobile */}
      <FilterSheet
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        visibleCount={visibleRaces.length}
        countries={countries}
        setCountries={setCountries}
        countryOptions={COUNTRY_OPTIONS}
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

/* ─── tiny inline component for the mobile active-filter chips ── */
function ActiveChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="flex items-center gap-1.5 flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-white border border-white/20 hover:bg-white/15 transition"
    >
      <span>{label}</span>
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  );
}
