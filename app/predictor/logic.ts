import { CONTEXT_MESSAGES } from "./constants";

/**
 * Predicts target race time using Riegel's Formula:
 * T2 = T1 * (D2 / D1) ^ 1.06
 */
export function predictTime(t1Seconds: number, d1Km: number, d2Km: number): number {
  if (t1Seconds <= 0 || d1Km <= 0 || d2Km <= 0) return 0;
  return t1Seconds * Math.pow(d2Km / d1Km, 1.06);
}

/**
 * Formats seconds into HH:MM:SS or MM:SS depending on whether hours > 0
 */
export function formatSeconds(seconds: number): string {
  const rounded = Math.round(seconds);
  const h = Math.floor(rounded / 3600);
  const m = Math.floor((rounded % 3600) / 60);
  const s = rounded % 60;

  const mStr = m.toString().padStart(2, "0");
  const sStr = s.toString().padStart(2, "0");

  if (h > 0) {
    return `${h}:${mStr}:${sStr}`;
  }
  return `${m}:${sStr}`;
}

/**
 * Formats pace in seconds/km to MM:SS
 */
export function formatPace(secondsPerKm: number): string {
  const rounded = Math.round(secondsPerKm);
  const m = Math.floor(rounded / 60);
  const s = rounded % 60;
  const sStr = s.toString().padStart(2, "0");
  return `${m}:${sStr}`;
}

/**
 * Looks up a contextual message based on the target distance and predicted time
 */
export function getContextMessage(predictedSeconds: number, distanceKey: string): string {
  const thresholds = CONTEXT_MESSAGES[distanceKey];
  if (!thresholds) return "";
  for (const t of thresholds) {
    if (predictedSeconds <= t.limit) {
      return t.message;
    }
  }
  return "";
}
