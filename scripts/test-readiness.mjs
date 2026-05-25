import assert from "node:assert";

// Core logic functions under test (replicated from logic.ts)
const DISTANCE_REFS = [
  { key: "5k", recommendedWeeklyKm: 25, minWeeks: 6 },
  { key: "10k", recommendedWeeklyKm: 40, minWeeks: 8 },
  { key: "half", recommendedWeeklyKm: 55, minWeeks: 12 },
  { key: "marathon", recommendedWeeklyKm: 70, minWeeks: 16 },
];

function calculateReadiness(distanceKey, weeks, mileage) {
  const ref = DISTANCE_REFS.find((r) => r.key === distanceKey);
  if (!ref) return { score: 0, volumeScore: 0, timeScore: 0 };

  const volumeRatio = mileage / ref.recommendedWeeklyKm;
  const volumeScore = Math.min(100, Math.max(0, volumeRatio * 100));

  let timeScore = 100;
  if (weeks <= 1) {
    timeScore = 30;
  } else if (weeks < ref.minWeeks) {
    timeScore = (weeks / ref.minWeeks) * 100;
  }

  const score = Math.min(100, Math.round(volumeScore * 0.7 + timeScore * 0.3));

  return {
    score,
    volumeScore: Math.round(volumeScore),
    timeScore: Math.round(timeScore),
  };
}

// Test 1: Marathon, 12 weeks, 30 km/wk -> volume ≈ 43, time = 75, final ≈ 53
const res1 = calculateReadiness("marathon", 12, 30);
console.log("Test 1 (Marathon):", res1);
assert.strictEqual(res1.volumeScore, 43);
assert.strictEqual(res1.timeScore, 75);
assert.strictEqual(res1.score, 53);

// Test 2: 10K, 8 weeks, 40 km/wk -> volume = 100, time = 100, final = 100
const res2 = calculateReadiness("10k", 8, 40);
console.log("Test 2 (10K):", res2);
assert.strictEqual(res2.volumeScore, 100);
assert.strictEqual(res2.timeScore, 100);
assert.strictEqual(res2.score, 100);

// Test 3: Half, 4 weeks, 20 km/wk -> volume ≈ 36, time ≈ 33, final ≈ 35
const res3 = calculateReadiness("half", 4, 20);
console.log("Test 3 (Half Marathon):", res3);
assert.strictEqual(res3.volumeScore, 36);
assert.strictEqual(res3.timeScore, 33);
assert.strictEqual(res3.score, 35);

console.log("\nAll readiness unit tests passed successfully! ✅");
