import { DISTANCE_REFS } from "./constants";

export interface ScoreBreakdown {
  score: number;
  volumeScore: number;
  timeScore: number;
  consistencyScore: number;
  baseScore: number;
  goalModifier: number;
}

/**
 * Calculates volume score, consistency score, time score, and final readiness score.
 */
export function calculateReadiness(
  distanceKey: string,
  weeks: number,
  longestRun: number,
  runsPerWeek: number,
  goal: string
): ScoreBreakdown {
  const ref = DISTANCE_REFS.find((r) => r.key === distanceKey);
  if (!ref) {
    return {
      score: 0,
      volumeScore: 0,
      timeScore: 0,
      consistencyScore: 0,
      baseScore: 0,
      goalModifier: 0,
    };
  }

  // 1. Estimated weekly volume
  const estimatedWeeklyKm = longestRun * runsPerWeek * 0.6;

  // 2. Volume Score
  const volumeRatio = estimatedWeeklyKm / ref.recommendedWeeklyKm;
  const volumeScore = Math.min(100, Math.max(0, volumeRatio * 100));

  // 3. Consistency Score
  let consistencyScore = 0;
  if (runsPerWeek >= 5) {
    consistencyScore = 100;
  } else if (runsPerWeek >= 3.5) {
    consistencyScore = 80;
  } else if (runsPerWeek >= 1.5) {
    consistencyScore = 40;
  }

  // 4. Time Score
  let timeScore = 100;
  if (weeks <= 1) {
    timeScore = 30; // Cap at 30 if race is this week or next
  } else if (weeks < ref.minWeeks) {
    timeScore = (weeks / ref.minWeeks) * 100;
  }

  // 5. Base Score
  const baseScore = Math.round(
    volumeScore * 0.40 +
    consistencyScore * 0.30 +
    timeScore * 0.30
  );

  // 6. Goal Modifier
  let goalModifier = 0;
  if (goal === "finish") {
    goalModifier = 10;
  } else if (goal === "pr") {
    goalModifier = 0;
  } else if (goal === "time") {
    goalModifier = -5;
  } else if (goal === "podium") {
    goalModifier = -15;
  }

  // 7. Final Score
  let score = Math.max(0, Math.min(100, baseScore + goalModifier));

  // 8. Podium Guardrail
  if (goal === "podium" && runsPerWeek < 3.5) {
    score = Math.min(50, score);
  }

  return {
    score,
    volumeScore: Math.round(volumeScore),
    timeScore: Math.round(timeScore),
    consistencyScore,
    baseScore,
    goalModifier,
  };
}

/**
 * Generates up to 2 personalized recommendations based on subscore weakness and goal
 */
export function getRecommendations(
  volumeScore: number,
  timeScore: number,
  consistencyScore: number,
  finalScore: number,
  distanceKey: string,
  longestRun: number,
  runsPerWeek: number,
  goal: string,
  weeks: number
): string[] {
  const ref = DISTANCE_REFS.find((r) => r.key === distanceKey);
  if (!ref) return [];

  // High score state: all sub-scores >= 70
  if (volumeScore >= 70 && consistencyScore >= 70 && timeScore >= 70) {
    return [
      "Lock in your peak with 2–3 quality sessions per week.",
      "Plan a 2-week taper before race day.",
    ];
  }

  // Identify triggered subscore recommendations
  const hasConsistency = consistencyScore < 70;
  const hasVolume = volumeScore < 70;
  const hasTime = timeScore < 70;

  // Consistency Rec text
  const runsLabel =
    runsPerWeek >= 5
      ? "5+"
      : runsPerWeek >= 3.5
      ? "3–4"
      : runsPerWeek >= 1.5
      ? "1–2"
      : "0";
  const recConsistency = `You're running ${runsLabel} times per week. Aim for 4+ runs/week to build consistency.`;

  // Volume Rec text
  const targetLongRun = Math.round(ref.recommendedWeeklyKm / 4);
  const recVolume = `Your longest run is ${longestRun}km. Build it to ${targetLongRun}km over the next 4 weeks.`;

  // Time Rec text
  const recTime = `Race is in ${weeks} weeks. Consider a shorter distance or a later race.`;

  // Goal-specific Rec text
  let hasGoalRec = false;
  let goalRecText = "";
  if (goal === "podium" && finalScore < 75) {
    hasGoalRec = true;
    goalRecText = "Podium goals need consistent 5+ days/week training. Reassess your goal or push harder.";
  } else if (goal === "time" && volumeScore < 80) {
    hasGoalRec = true;
    goalRecText = "Time goals require strong volume. Lock in your weekly base before chasing splits.";
  } else if (goal === "finish" && finalScore > 70) {
    hasGoalRec = true;
    goalRecText = "You're more than ready to finish. Consider setting a stretch time goal.";
  }

  // Priority: show consistency rec first if triggered, then volume, then time.
  // If the goal-specific rec is more relevant than a sub-score rec, swap.
  const candidates: string[] = [];

  // 1. Consistency / Podium Goal Swap
  if (hasConsistency) {
    if (hasGoalRec && goal === "podium") {
      candidates.push(goalRecText);
      hasGoalRec = false; // Used it
    } else {
      candidates.push(recConsistency);
    }
  }

  // 2. Volume / Time Goal Swap
  if (hasVolume) {
    if (hasGoalRec && goal === "time") {
      candidates.push(goalRecText);
      hasGoalRec = false; // Used it
    } else {
      candidates.push(recVolume);
    }
  }

  // 3. Time Rec
  if (hasTime) {
    candidates.push(recTime);
  }

  // 4. Goal Rec (if not used yet)
  if (hasGoalRec) {
    candidates.push(goalRecText);
  }

  // Cap at 2 bullets total
  return candidates.slice(0, 2);
}

