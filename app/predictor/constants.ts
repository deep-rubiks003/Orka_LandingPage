export interface DistanceOption {
  key: string;
  label: string;
  km: number;
}

export const DISTANCE_OPTIONS: DistanceOption[] = [
  { key: "5k", label: "5K", km: 5.0 },
  { key: "10k", label: "10K", km: 10.0 },
  { key: "half", label: "Half Marathon", km: 21.0975 },
  { key: "marathon", label: "Marathon", km: 42.195 },
];

export const CONTEXT_MESSAGES: Record<string, { limit: number; message: string }[]> = {
  marathon: [
    { limit: 3 * 3600, message: "Sub-3 territory — elite-amateur level" },
    { limit: 3.5 * 3600, message: "Boston Qualifier range" },
    { limit: 4 * 3600, message: "Sub-4 marathon — top 25% of finishers" },
    { limit: 4.5 * 3600, message: "Solid mid-pack performance" },
    { limit: 5.5 * 3600, message: "Comfortable finisher pace" },
    { limit: Infinity, message: "Goal: cross the line strong" },
  ],
  half: [
    { limit: 1.5 * 3600, message: "Sub-1:30 — strong performance" },
    { limit: 1.75 * 3600, message: "Top-quarter pace" },
    { limit: 2 * 3600, message: "Sub-2 half — solid territory" },
    { limit: 2.5 * 3600, message: "Mid-pack pace" },
    { limit: Infinity, message: "Goal: cross the line strong" },
  ],
  "10k": [
    { limit: 40 * 60, message: "Sub-40 — strong performance" },
    { limit: 50 * 60, message: "Solid 10K pace" },
    { limit: 60 * 60, message: "Mid-pack territory" },
    { limit: Infinity, message: "Comfortable 10K pace" },
  ],
  "5k": [
    { limit: 20 * 60, message: "Sub-20 — strong performance" },
    { limit: 25 * 60, message: "Solid 5K pace" },
    { limit: 30 * 60, message: "Mid-pack territory" },
    { limit: Infinity, message: "Goal: cross the line strong" },
  ],
};
