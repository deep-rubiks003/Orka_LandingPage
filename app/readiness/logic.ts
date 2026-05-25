import { DISTANCE_REFS } from "./constants";

export interface ScoreBreakdown {
  score: number;
  volumeScore: number;
  timeScore: number;
}

/**
 * Calculates volume score, time score, and final readiness score.
 */
export function calculateReadiness(
  distanceKey: string,
  weeks: number,
  mileage: number
): ScoreBreakdown {
  const ref = DISTANCE_REFS.find((r) => r.key === distanceKey);
  if (!ref) {
    return { score: 0, volumeScore: 0, timeScore: 0 };
  }

  // 1. Volume Score
  const volumeRatio = mileage / ref.recommendedWeeklyKm;
  const volumeScore = Math.min(100, Math.max(0, volumeRatio * 100));

  // 2. Time Score
  let timeScore = 100;
  if (weeks <= 1) {
    timeScore = 30; // Cap at 30 if race is this week or next
  } else if (weeks < ref.minWeeks) {
    timeScore = (weeks / ref.minWeeks) * 100;
  }

  // 3. Final Score
  const score = Math.min(100, Math.round(volumeScore * 0.7 + timeScore * 0.3));

  return {
    score,
    volumeScore: Math.round(volumeScore),
    timeScore: Math.round(timeScore),
  };
}

/**
 * Generates up to 2 personalized recommendations based on subscore weakness
 */
export function getRecommendations(
  volumeScore: number,
  timeScore: number,
  distanceKey: string,
  mileage: number,
  weeks: number
): string[] {
  const ref = DISTANCE_REFS.find((r) => r.key === distanceKey);
  if (!ref) return [];

  const recommendations: string[] = [];

  if (volumeScore < 70) {
    const target = Math.round(ref.recommendedWeeklyKm * 0.65);
    recommendations.push(
      `You're running ${mileage}km/wk. Aim for ${target}km/wk over the next 4 weeks.`
    );
  }

  if (timeScore < 70) {
    recommendations.push(
      `Race is in ${weeks} weeks. Consider a shorter distance or a later race.`
    );
  }

  // If both subscores are good (>= 70)
  if (volumeScore >= 70 && timeScore >= 70) {
    recommendations.push("Lock in your peak with 2–3 quality sessions per week.");
    recommendations.push("Plan a 2-week taper before race day.");
  }

  return recommendations.slice(0, 2);
}
