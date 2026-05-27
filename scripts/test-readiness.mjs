import assert from "node:assert";

// Core logic functions under test (replicated from logic.ts)
const DISTANCE_REFS = [
  { key: "5k", recommendedWeeklyKm: 25, minWeeks: 6 },
  { key: "10k", recommendedWeeklyKm: 40, minWeeks: 8 },
  { key: "half", recommendedWeeklyKm: 55, minWeeks: 12 },
  { key: "marathon", recommendedWeeklyKm: 70, minWeeks: 16 },
];

function calculateReadiness(distanceKey, weeks, longestRun, runsPerWeek, goal) {
  const ref = DISTANCE_REFS.find((r) => r.key === distanceKey);
  if (!ref) return { score: 0, volumeScore: 0, timeScore: 0, consistencyScore: 0, baseScore: 0, goalModifier: 0 };

  const estimatedWeeklyKm = longestRun * runsPerWeek * 0.6;
  const volumeRatio = estimatedWeeklyKm / ref.recommendedWeeklyKm;
  const volumeScore = Math.min(100, Math.max(0, volumeRatio * 100));

  let consistencyScore = 0;
  if (runsPerWeek >= 5) {
    consistencyScore = 100;
  } else if (runsPerWeek >= 3.5) {
    consistencyScore = 80;
  } else if (runsPerWeek >= 1.5) {
    consistencyScore = 40;
  }

  let timeScore = 100;
  if (weeks <= 1) {
    timeScore = 30;
  } else if (weeks < ref.minWeeks) {
    timeScore = (weeks / ref.minWeeks) * 100;
  }

  const baseScore = Math.round(
    volumeScore * 0.40 +
    consistencyScore * 0.30 +
    timeScore * 0.30
  );

  let goalModifier = 0;
  if (goal === "finish") goalModifier = 10;
  else if (goal === "pr") goalModifier = 0;
  else if (goal === "time") goalModifier = -5;
  else if (goal === "podium") goalModifier = -15;

  let score = Math.max(0, Math.min(100, baseScore + goalModifier));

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

// Test 1: Marathon, 16 weeks, longest_run=20km, runs_per_week=3.5, goal="pr"
// -> estimated_volume = 42, volume_score = 60, consistency_score = 80, time_score = 100, base_score = 78, final = 78
const res1 = calculateReadiness("marathon", 16, 20, 3.5, "pr");
console.log("Test 1 (Marathon V2 PR):", res1);
assert.strictEqual(res1.volumeScore, 60);
assert.strictEqual(res1.consistencyScore, 80);
assert.strictEqual(res1.timeScore, 100);
assert.strictEqual(res1.baseScore, 78);
assert.strictEqual(res1.score, 78);

// Test 2: 10K, 8 weeks, longest_run=8km, runs_per_week=3.5, goal="finish"
// -> estimated_volume = 16.8, volume_score = 42, consistency_score = 80, time_score = 100, base_score = 71, final = 81
const res2 = calculateReadiness("10k", 8, 8, 3.5, "finish");
console.log("Test 2 (10K V2 Finish):", res2);
assert.strictEqual(res2.volumeScore, 42);
assert.strictEqual(res2.consistencyScore, 80);
assert.strictEqual(res2.timeScore, 100);
assert.strictEqual(res2.baseScore, 71);
assert.strictEqual(res2.score, 81);

// Test 3: Marathon, 4 weeks, longest_run=10km, runs_per_week=1.5, goal="podium"
// -> estimated_volume = 9, volume_score = 13, consistency_score = 40, time_score = 25, base_score = 25, final = 10
const res3 = calculateReadiness("marathon", 4, 10, 1.5, "podium");
console.log("Test 3 (Marathon V2 Podium):", res3);
assert.strictEqual(res3.volumeScore, 13);
assert.strictEqual(res3.consistencyScore, 40);
assert.strictEqual(res3.timeScore, 25);
assert.strictEqual(res3.baseScore, 25);
assert.strictEqual(res3.score, 10);

// Test 4: Podium guardrail (force cap = 50)
// Marathon, 16 weeks, longest_run=30km, runs_per_week=1.5, goal="podium"
// -> estimated_volume = 27, volume_score = 39, consistency_score = 40, time_score = 100, base_score = 58, base + mod = 43 (no cap trigger, final = 43)
// Let's do Marathon, 16 weeks, longest_run=70km, runs_per_week=1.5, goal="podium"
// -> estimated_volume = 63, volume_score = 90, consistency_score = 40, time_score = 100, base_score = 78, base + mod = 63 -> capped at 50!
const res4 = calculateReadiness("marathon", 16, 70, 1.5, "podium");
console.log("Test 4 (Podium Guardrail cap = 50):", res4);
assert.strictEqual(res4.score, 50);

console.log("\nAll readiness V2 unit tests passed successfully! ✅");

