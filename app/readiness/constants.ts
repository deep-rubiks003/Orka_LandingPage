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
