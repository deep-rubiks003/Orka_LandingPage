"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DEFAULTS,
  DISTANCE_PARAM,
  EVENTS,
  ORKA_APP_URL,
  RACES,
  TIME_LIMITS,
  type RaceKey,
} from "@/lib/predictor/constants";
import { predict } from "@/lib/predictor/logic";
import { track } from "@/lib/predictor/analytics";

/* ─── helpers ─────────────────────────────────────────────────── */

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function buildAppUrl(target: RaceKey, predictedSeconds: number, paceSeconds: number): string {
  const params = new URLSearchParams({
    distance: DISTANCE_PARAM[target],
    predicted: String(Math.round(predictedSeconds)),
    pace: String(Math.round(paceSeconds)),
  });
  const sep = ORKA_APP_URL.includes("?") ? "&" : "?";
  return `${ORKA_APP_URL}${sep}${params.toString()}`;
}

/* ─── component ───────────────────────────────────────────────── */

export default function RaceTimePredictor() {
  const [recent, setRecent] = useState<RaceKey>(DEFAULTS.recent);
  const [target, setTarget] = useState<RaceKey>(DEFAULTS.target);
  const [hours, setHours] = useState(DEFAULTS.hours);
  const [minutes, setMinutes] = useState(DEFAULTS.minutes);
  const [seconds, setSeconds] = useState(DEFAULTS.seconds);

  const [started, setStarted] = useState(false);
  function markStarted() {
    if (!started) {
      setStarted(true);
      track(EVENTS.started);
    }
  }

  const result = useMemo(
    () => predict({ recent, target, hours, minutes, seconds }),
    [recent, target, hours, minutes, seconds],
  );

  /* predictor_calculated — fire (debounced) whenever a valid prediction renders */
  useEffect(() => {
    if (result.status !== "ok" && result.status !== "same_distance") return;
    const id = window.setTimeout(() => {
      track(EVENTS.calculated, {
        input_distance: recent,
        output_distance: target,
        predicted_seconds: Math.round(result.predictedSeconds),
      });
    }, 500);
    return () => window.clearTimeout(id);
  }, [result.status, result.predictedSeconds, recent, target]);

  function onTimeChange(setter: (n: number) => void, max: number) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      markStarted();
      const raw = e.target.value;
      if (raw === "") {
        setter(0);
        return;
      }
      const n = parseInt(raw, 10);
      if (Number.isNaN(n)) return;
      setter(clamp(n, 0, max));
    };
  }

  function onSelectChange(setter: (v: RaceKey) => void) {
    return (e: React.ChangeEvent<HTMLSelectElement>) => {
      markStarted();
      setter(e.target.value as RaceKey);
    };
  }

  function handleRetry() {
    track(EVENTS.retryClicked);
    setRecent(DEFAULTS.recent);
    setTarget(DEFAULTS.target);
    setHours(DEFAULTS.hours);
    setMinutes(DEFAULTS.minutes);
    setSeconds(DEFAULTS.seconds);
    setStarted(false);
  }

  function handleCta() {
    track(EVENTS.ctaClicked, {
      input_distance: recent,
      output_distance: target,
      predicted_seconds: Math.round(result.predictedSeconds),
      pace_seconds: Math.round(result.paceSecondsPerKm),
    });
  }

  const recentLabel = RACES.find((r) => r.key === recent)?.label ?? recent;
  const targetLabel = RACES.find((r) => r.key === target)?.label ?? target;
  const inputTimeLabel = result.inputSeconds > 0
    ? new Date(result.inputSeconds * 1000).toISOString().substring(11, 19).replace(/^00:/, "")
    : "";

  const selectClass =
    "w-full appearance-none bg-white/5 border border-white/20 text-white rounded-2xl px-4 py-3.5 text-base font-medium focus:outline-none focus:bg-white/10 focus:border-[#75abc3]/60 transition [color-scheme:dark] cursor-pointer";
  const timeInputClass =
    "w-full bg-white/5 border border-white/20 text-white text-center text-2xl font-bold tabular-nums rounded-2xl py-3 px-2 focus:outline-none focus:bg-white/10 focus:border-[#75abc3]/60 transition min-h-[56px]";

  return (
    <section className="relative z-20 min-h-screen w-full pt-24 lg:pt-28 pb-16 bg-[#0a1118]/95 border-t border-white/5">
      <div className="px-6 lg:px-12 max-w-xl mx-auto">
        {/* Heading */}
        <div className="mb-8 text-center">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#75abc3]">
            Free tool
          </span>
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-white mt-2">
            Race Time Predictor
          </h1>
          <p className="text-white/60 mt-2 text-sm lg:text-base">
            Enter a recent race time and see your predicted finish for any distance.
          </p>
        </div>

        {/* ── Form ── */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5 lg:p-6 space-y-5">
          {/* Recent distance */}
          <div>
            <label htmlFor="recent" className="block text-sm font-semibold text-white/80 mb-2">
              Recent race distance
            </label>
            <div className="relative">
              <select id="recent" value={recent} onChange={onSelectChange(setRecent)} className={selectClass}>
                {RACES.map((r) => (
                  <option key={r.key} value={r.key} className="bg-[#0a1118]">
                    {r.label}
                  </option>
                ))}
              </select>
              <Chevron />
            </div>
          </div>

          {/* Finish time */}
          <div>
            <label className="block text-sm font-semibold text-white/80 mb-2">Your finish time</label>
            <div className="grid grid-cols-3 gap-3">
              <TimeField label="hrs" value={hours} max={TIME_LIMITS.hours.max} onChange={onTimeChange(setHours, TIME_LIMITS.hours.max)} className={timeInputClass} />
              <TimeField label="min" value={minutes} max={TIME_LIMITS.minutes.max} onChange={onTimeChange(setMinutes, TIME_LIMITS.minutes.max)} className={timeInputClass} />
              <TimeField label="sec" value={seconds} max={TIME_LIMITS.seconds.max} onChange={onTimeChange(setSeconds, TIME_LIMITS.seconds.max)} className={timeInputClass} />
            </div>
          </div>

          {/* Target distance */}
          <div>
            <label htmlFor="target" className="block text-sm font-semibold text-white/80 mb-2">
              Target race distance
            </label>
            <div className="relative">
              <select id="target" value={target} onChange={onSelectChange(setTarget)} className={selectClass}>
                {RACES.map((r) => (
                  <option key={r.key} value={r.key} className="bg-[#0a1118]">
                    {r.label}
                  </option>
                ))}
              </select>
              <Chevron />
            </div>
          </div>
        </div>

        {/* ── Result ── */}
        <div className="mt-6">
          {result.status === "empty" && (
            <p className="text-center text-white/50 text-sm py-8">
              Enter your time above to see your prediction.
            </p>
          )}

          {result.status === "too_fast" && (
            <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 px-5 py-4 text-center">
              <p className="text-amber-200 text-sm font-medium">Please double-check your time.</p>
            </div>
          )}

          {(result.status === "ok" || result.status === "same_distance") && (
            <div className="rounded-3xl border border-[#75abc3]/25 bg-gradient-to-b from-[#75abc3]/[0.08] to-transparent p-6 lg:p-8 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/50">
                {result.status === "same_distance"
                  ? `Your current ${targetLabel} time`
                  : "Your predicted time"}
              </p>

              {/* Hero time — fades on each update */}
              <p
                key={result.predictedLabel}
                className="predict-fade text-5xl lg:text-6xl font-extrabold text-white tabular-nums my-3 leading-none"
              >
                {result.predictedLabel}
              </p>
              <p className="text-white/70 font-medium">{targetLabel}</p>

              <div className="h-px bg-white/10 my-5" />

              <p className="text-lg font-bold text-[#75abc3] tabular-nums">{result.paceLabel} /km</p>

              {result.status === "ok" && (
                <p className="text-xs text-white/45 mt-1.5">
                  Based on your recent {recentLabel} in {inputTimeLabel}
                </p>
              )}

              {result.shorterFromLonger && (
                <p className="text-xs text-white/45 mt-2">
                  Predictions are most accurate going shorter to longer.
                </p>
              )}

              {result.context && (
                <p className="text-sm text-white/80 font-medium mt-4">{result.context}</p>
              )}

              {/* Primary CTA */}
              <a
                href={buildAppUrl(target, result.predictedSeconds, result.paceSecondsPerKm)}
                onClick={handleCta}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-brand-main text-white px-6 py-4 rounded-full text-base font-bold hover:bg-white hover:text-brand-main transition-colors shadow-lg min-h-[44px]"
              >
                Beat this with Orka →
              </a>

              {/* Retry */}
              <button
                type="button"
                onClick={handleRetry}
                className="mt-4 text-white/55 hover:text-white text-sm font-medium transition-colors"
              >
                ↻ Try a different race
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─── small presentational pieces ─────────────────────────────── */

function Chevron() {
  return (
    <svg
      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function TimeField({
  label,
  value,
  max,
  onChange,
  className,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className: string;
}) {
  return (
    <div>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        value={value}
        onChange={onChange}
        aria-label={label}
        className={className}
      />
      <span className="block text-center text-[11px] uppercase tracking-wider text-white/40 mt-1.5">
        {label}
      </span>
    </div>
  );
}
