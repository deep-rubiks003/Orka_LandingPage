export interface DistanceReference {
  key: string;
  label: string;
  recommendedWeeklyKm: number;
  minWeeks: number;
}

export const DISTANCE_REFS: DistanceReference[] = [
  { key: "5k", label: "5K", recommendedWeeklyKm: 25, minWeeks: 6 },
  { key: "10k", label: "10K", recommendedWeeklyKm: 40, minWeeks: 8 },
  { key: "half", label: "Half Marathon", recommendedWeeklyKm: 55, minWeeks: 12 },
  { key: "marathon", label: "Marathon", recommendedWeeklyKm: 70, minWeeks: 16 },
];

export interface VerdictTier {
  minScore: number;
  maxScore: number;
  title: string;
  message: string;
  color: string; // Hex color code
}

export const VERDICT_TIERS: VerdictTier[] = [
  {
    minScore: 80,
    maxScore: 100,
    title: "On track",
    message: "You're race-ready. Now sharpen the edges.",
    color: "#16a34a",
  },
  {
    minScore: 55,
    maxScore: 79,
    title: "Almost there",
    message: "Solid base. A focused block gets you to the line.",
    color: "#eab308",
  },
  {
    minScore: 30,
    maxScore: 54,
    title: "Behind schedule",
    message: "You can still make it, but the next {weeks} weeks need to count.",
    color: "#f97316",
  },
  {
    minScore: 0,
    maxScore: 29,
    title: "High risk",
    message: "Race day is tight. Consider a shorter distance or a later race.",
    color: "#dc2626",
  },
];

export interface RunsPerWeekOption {
  label: string;
  value: number;
}

export const RUNS_PER_WEEK_OPTIONS: RunsPerWeekOption[] = [
  { label: "0", value: 0 },
  { label: "1–2", value: 1.5 },
  { label: "3–4", value: 3.5 },
  { label: "5+", value: 5 },
];

export type GoalKey = "finish" | "pr" | "time" | "podium";

export interface GoalOption {
  key: GoalKey;
  label: string;
  /** Compact label for the pill grid */
  short: string;
  modifier: number;
}

export const GOAL_OPTIONS: GoalOption[] = [
  { key: "finish", label: "Just finish", short: "Finish", modifier: 10 },
  { key: "pr", label: "Beat my PR", short: "Beat PR", modifier: 0 },
  { key: "time", label: "Specific time goal", short: "Time", modifier: -5 },
  { key: "podium", label: "Podium / qualify", short: "Podium", modifier: -15 },
];

