import assert from "node:assert";

// Core logic functions under test
function predictTime(t1Seconds, d1Km, d2Km) {
  if (t1Seconds <= 0 || d1Km <= 0 || d2Km <= 0) return 0;
  return t1Seconds * Math.pow(d2Km / d1Km, 1.06);
}

function formatSeconds(seconds) {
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

// Example test 1: 10K in 50:00 → Marathon prediction
const t1 = 50 * 60; // 50 mins = 3000s
const pred1 = predictTime(t1, 10.0, 42.195);
console.log("Test 1: 10K in 50:00 -> Marathon predicted:", formatSeconds(pred1));
assert.ok(Math.abs(pred1 - 13801.08) < 1.0);
assert.strictEqual(formatSeconds(pred1), "3:50:01");

// Example test 2: 5K in 25:00 → 10K prediction
const t2 = 25 * 60; // 25 mins = 1500s
const pred2 = predictTime(t2, 5.0, 10.0);
console.log("Test 2: 5K in 25:00 -> 10K predicted:", formatSeconds(pred2));
assert.ok(Math.abs(pred2 - 3127.35) < 1.0);
assert.strictEqual(formatSeconds(pred2), "52:07");

// Example test 3: Half in 1:45:00 → Marathon prediction
const t3 = 1 * 3600 + 45 * 60; // 6300s
const pred3 = predictTime(t3, 21.0975, 42.195);
console.log("Test 3: Half in 1:45:00 -> Marathon predicted:", formatSeconds(pred3));
assert.ok(Math.abs(pred3 - 13134.87) < 1.0);
assert.strictEqual(formatSeconds(pred3), "3:38:55");

console.log("\nAll unit tests passed successfully! ✅");
