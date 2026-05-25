"use client";

import { useEffect, useRef, useState } from "react";

export type TerrainBucket = "road" | "trail" | "mixed";

interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  visibleCount: number;

  countries: Set<string>;
  setCountries: (s: Set<string>) => void;
  countryOptions: ReadonlyArray<{ value: string; label: string }>;

  distances: Set<number>;
  setDistances: (s: Set<number>) => void;
  distanceOptions: ReadonlyArray<number>;

  terrains: Set<TerrainBucket>;
  setTerrains: (s: Set<TerrainBucket>) => void;
  terrainOptions: ReadonlyArray<{ value: TerrainBucket; label: string }>;

  dateFrom: string;
  dateTill: string;
  setDateFrom: (v: string) => void;
  setDateTill: (v: string) => void;

  clearAll: () => void;
}

function toggle<T>(set: Set<T>, val: T): Set<T> {
  const next = new Set(set);
  if (next.has(val)) {
    next.delete(val);
  } else {
    next.add(val);
  }
  return next;
}

export default function FilterSheet({
  open,
  onClose,
  visibleCount,
  countries,
  setCountries,
  countryOptions,
  distances,
  setDistances,
  distanceOptions,
  terrains,
  setTerrains,
  terrainOptions,
  dateFrom,
  dateTill,
  setDateFrom,
  setDateTill,
  clearAll,
}: FilterSheetProps) {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const touchStartY = useRef<number | null>(null);

  // lock body scroll while open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // close on Esc
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function onTouchStart(e: React.TouchEvent) {
    touchStartY.current = e.touches[0].clientY;
  }
  function onTouchMove(e: React.TouchEvent) {
    if (touchStartY.current === null) return;
    const dy = e.touches[0].clientY - touchStartY.current;
    if (dy > 0) setDragOffset(dy);
  }
  function onTouchEnd() {
    if (dragOffset > 80) onClose();
    setDragOffset(0);
    touchStartY.current = null;
  }

  return (
    <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      {/* sheet */}
      <div
        ref={sheetRef}
        className="absolute bottom-0 left-0 right-0 max-h-[90vh] bg-[#0d2336]/95 backdrop-blur-2xl border-t border-white/15 rounded-t-3xl shadow-2xl flex flex-col"
        style={{ transform: `translateY(${dragOffset}px)`, transition: dragOffset === 0 ? "transform 0.2s ease-out" : "none" }}
      >
        {/* drag handle + header */}
        <div
          className="flex-shrink-0 pt-3 pb-2"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div className="w-12 h-1.5 bg-white/30 rounded-full mx-auto" />
        </div>
        <div className="flex items-center justify-between px-6 pb-4 border-b border-white/10 flex-shrink-0">
          <h3 className="text-xl font-bold text-white">Filters</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/10 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* scrolling body */}
        <div className="overflow-y-auto px-6 py-5 flex-1">
          {/* Location */}
          {countryOptions.length > 0 && (
          <section className="mb-6">
            <h4 className="text-white/60 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              Location
            </h4>
            <div className="grid grid-cols-1 gap-1">
              {countryOptions.map((c) => {
                const selected = countries.has(c.value);
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCountries(toggle(countries, c.value))}
                    className="w-full flex items-center gap-3 px-1 py-3 text-base text-white hover:bg-white/5 rounded-lg transition text-left"
                  >
                    <span
                      className={`w-5 h-5 rounded flex-shrink-0 border flex items-center justify-center transition-colors ${selected ? "bg-brand-main border-brand-main" : "border-white/30"
                        }`}
                    >
                      {selected && (
                        <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>
                    {c.label}
                  </button>
                );
              })}
            </div>
          </section>
          )}

          {/* Distance */}
          <section className="mb-6">
            <h4 className="text-white/60 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              Distance
            </h4>
            <div className="flex flex-wrap gap-2">
              {distanceOptions.map((d) => {
                const selected = distances.has(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDistances(toggle(distances, d))}
                    className={`px-4 py-2.5 rounded-full text-sm font-semibold border transition-colors ${selected
                        ? "bg-white text-brand-main border-white"
                        : "bg-white/5 text-white border-white/20 hover:bg-white/10"
                      }`}
                  >
                    {d === 90 ? "90K+" : `${d}K`}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Terrain */}
          <section className="mb-6">
            <h4 className="text-white/60 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              Terrain
            </h4>
            <div className="flex flex-wrap gap-2">
              {terrainOptions.map((t) => {
                const selected = terrains.has(t.value);
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setTerrains(toggle(terrains, t.value))}
                    className={`px-4 py-2.5 rounded-full text-sm font-semibold border transition-colors ${selected
                        ? "bg-white text-brand-main border-white"
                        : "bg-white/5 text-white border-white/20 hover:bg-white/10"
                      }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Date */}
          <section className="mb-2">
            <h4 className="text-white/60 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              Date range
            </h4>
            <label className="block text-white/80 text-sm mb-1.5">From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                const v = e.target.value;
                setDateFrom(v);
                if (dateTill && v > dateTill) setDateTill("");
              }}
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
          </section>
        </div>

        {/* sticky bottom action row */}
        <div className="flex-shrink-0 flex items-center gap-3 px-6 pt-3 pb-safe border-t border-white/10">
          <button
            type="button"
            onClick={clearAll}
            className="flex-1 text-white/80 hover:text-white text-base font-semibold px-5 py-3 rounded-full border border-white/20 transition"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-[2] bg-brand-main text-white text-base font-bold px-5 py-3 rounded-full hover:bg-white hover:text-brand-main transition shadow-lg"
          >
            Show {visibleCount} races
          </button>
        </div>
      </div>
    </div>
  );
}
