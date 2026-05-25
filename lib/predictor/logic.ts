/* Race Time Predictor — pure logic. No React, no DOM. Easy to unit test.
   Riegel's formula: T2 = T1 × (D2 / D1) ^ 1.06 */

import {
  CONTEXT_BANDS,
  MIN_PLAUSIBLE_PACE_S,
  RACE_KM,
  RIEGEL_EXPONENT,
  type RaceKey,
} from "./constants";

/* Convert hours / minutes / seconds to total seconds. */
export function timeToSeconds(hours: number, minutes: number, seconds: number): number {
  return hours * 3600 + minutes * 60 + seconds;
}

/* Core Riegel prediction. Inputs in seconds + km, output in seconds. */
export function predictTime(t1Seconds: number, d1Km: number, d2Km: number): number {
  return t1Seconds * Math.pow(d2Km / d1Km, RIEGEL_EXPONENT);
}

/* Format a duration as H:MM:SS, dropping the hours segment when zero
   (e.g. 13702 → "3:48:22", 3007 → "50:07"). */
export function formatDuration(totalSeconds: number): string {
  const t = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/* Pace per km in seconds. */
export function pacePerKm(totalSeconds: number, distanceKm: number): number {
  return totalSeconds / distanceKm;
}

/* Format a per-km pace as M:SS (e.g. 324 → "5:24"). */
export function formatPace(secondsPerKm: number): string {
  const t = Math.max(0, Math.round(secondsPerKm));
  const m = Math.floor(t / 60);
  const s = t % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/* One-line contextualizer for a predicted time on the target distance. */
export function contextMessage(target: RaceKey, predictedSeconds: number): string {
  const bands = CONTEXT_BANDS[target];
  const band = bands.find((b) => predictedSeconds < b.maxSeconds) ?? bands[bands.length - 1];
  return band.message;
}

export type PredictStatus = "empty" | "too_fast" | "same_distance" | "ok";

export interface PredictionResult {
  status: PredictStatus;
  inputSeconds: number;
  predictedSeconds: number; // equals inputSeconds for same_distance
  predictedLabel: string;
  paceSecondsPerKm: number;
  paceLabel: string;
  context: string; // "" for same_distance / non-ok
  shorterFromLonger: boolean; // target shorter than recent (less accurate)
}

const EMPTY_RESULT: PredictionResult = {
  status: "empty",
  inputSeconds: 0,
  predictedSeconds: 0,
  predictedLabel: "",
  paceSecondsPerKm: 0,
  paceLabel: "",
  context: "",
  shorterFromLonger: false,
};

/* End-to-end prediction with all spec'd edge cases handled. */
export function predict(input: {
  recent: RaceKey;
  target: RaceKey;
  hours: number;
  minutes: number;
  seconds: number;
}): PredictionResult {
  const { recent, target, hours, minutes, seconds } = input;
  const inputSeconds = timeToSeconds(hours, minutes, seconds);
  const d1 = RACE_KM[recent];
  const d2 = RACE_KM[target];

  // Empty / zero time → no result block.
  if (inputSeconds <= 0) return EMPTY_RESULT;

  // Impossibly fast → ask the user to re-check.
  const inputPace = inputSeconds / d1;
  if (inputPace < MIN_PLAUSIBLE_PACE_S) {
    return { ...EMPTY_RESULT, status: "too_fast", inputSeconds };
  }

  // Same distance → echo the time + pace, skip prediction.
  if (recent === target) {
    return {
      status: "same_distance",
      inputSeconds,
      predictedSeconds: inputSeconds,
      predictedLabel: formatDuration(inputSeconds),
      paceSecondsPerKm: inputPace,
      paceLabel: formatPace(inputPace),
      context: "",
      shorterFromLonger: false,
    };
  }

  const predictedSeconds = predictTime(inputSeconds, d1, d2);
  const pace = pacePerKm(predictedSeconds, d2);

  return {
    status: "ok",
    inputSeconds,
    predictedSeconds,
    predictedLabel: formatDuration(predictedSeconds),
    paceSecondsPerKm: pace,
    paceLabel: formatPace(pace),
    context: contextMessage(target, predictedSeconds),
    shorterFromLonger: d2 < d1,
  };
}
