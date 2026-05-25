/* Race Time Predictor — static config (pure data, no React/DOM). */

export type RaceKey = "5K" | "10K" | "Half Marathon" | "Marathon";

export interface RaceOption {
  key: RaceKey;
  label: string;
  km: number;
}

/* Official distances in km (per spec). */
export const RACES: readonly RaceOption[] = [
  { key: "5K", label: "5K", km: 5.0 },
  { key: "10K", label: "10K", km: 10.0 },
  { key: "Half Marathon", label: "Half Marathon", km: 21.0975 },
  { key: "Marathon", label: "Marathon", km: 42.195 },
] as const;

export const RACE_KM: Record<RaceKey, number> = {
  "5K": 5.0,
  "10K": 10.0,
  "Half Marathon": 21.0975,
  Marathon: 42.195,
};

/* Riegel's fatigue exponent (1981). T2 = T1 × (D2/D1)^1.06 */
export const RIEGEL_EXPONENT = 1.06;

/* Form defaults (per spec): recent 10K, 0h 50m 0s, target Marathon. */
export const DEFAULTS = {
  recent: "10K" as RaceKey,
  target: "Marathon" as RaceKey,
  hours: 0,
  minutes: 50,
  seconds: 0,
};

export const TIME_LIMITS = {
  hours: { min: 0, max: 10 },
  minutes: { min: 0, max: 59 },
  seconds: { min: 0, max: 59 },
};

/* Fastest credible pace in seconds/km (~2:30/km — quicker than any human).
   Anything faster trips the "double-check your time" validation. */
export const MIN_PLAUSIBLE_PACE_S = 150;

/* CTA destination. TODO: set the real Orka app URL (shared with the header's
   "Get App" button). Prediction is appended as query params on click. */
export const ORKA_APP_URL = "#";

/* Analytics event names (provider-agnostic — see lib/predictor/analytics.ts). */
export const EVENTS = {
  started: "predictor_quiz_started",
  calculated: "predictor_calculated",
  ctaClicked: "predictor_cta_clicked",
  retryClicked: "predictor_retry_clicked",
} as const;

/* CTA param slug for each target distance (e.g. ?distance=marathon). */
export const DISTANCE_PARAM: Record<RaceKey, string> = {
  "5K": "5k",
  "10K": "10k",
  "Half Marathon": "half",
  Marathon: "marathon",
};

/* One-line context message bands. Upper-exclusive, ascending; the final
   band uses Infinity. A time exactly on a boundary falls into the higher
   band (e.g. exactly 3:00:00 → "Boston Qualifier range", not "Sub-3"). */
export interface ContextBand {
  maxSeconds: number;
  message: string;
}

export const CONTEXT_BANDS: Record<RaceKey, ContextBand[]> = {
  Marathon: [
    { maxSeconds: 10800, message: "Sub-3 territory — elite-amateur level" },
    { maxSeconds: 12600, message: "Boston Qualifier range" },
    { maxSeconds: 14400, message: "Sub-4 marathon — top 25% of finishers" },
    { maxSeconds: 16200, message: "Solid mid-pack performance" },
    { maxSeconds: 19800, message: "Comfortable finisher pace" },
    { maxSeconds: Infinity, message: "Goal: cross the line strong" },
  ],
  "Half Marathon": [
    { maxSeconds: 5400, message: "Sub-1:30 — strong performance" },
    { maxSeconds: 6300, message: "Top-quarter pace" },
    { maxSeconds: 7200, message: "Sub-2 half — solid territory" },
    { maxSeconds: 9000, message: "Mid-pack pace" },
    { maxSeconds: Infinity, message: "Goal: cross the line strong" },
  ],
  "10K": [
    { maxSeconds: 2400, message: "Sub-40 — strong performance" },
    { maxSeconds: 3000, message: "Solid 10K pace" },
    { maxSeconds: 3600, message: "Mid-pack territory" },
    { maxSeconds: Infinity, message: "Comfortable 10K pace" },
  ],
  "5K": [
    { maxSeconds: 1200, message: "Sub-20 — strong performance" },
    { maxSeconds: 1500, message: "Solid 5K pace" },
    { maxSeconds: 1800, message: "Mid-pack territory" },
    { maxSeconds: Infinity, message: "Goal: cross the line strong" },
  ],
};
