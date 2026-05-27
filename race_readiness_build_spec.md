# BUILD SPEC: Race Readiness Score Tool

*Simplified v1 — for Claude Code*

---

## Overview

A free interactive tool on the Orka landing page. The user enters a few details about an upcoming race and gets a 0–100 readiness score with a short verdict. The result page ends with a CTA to the Orka app for a full training plan.

Orka is a running training-plan app. This tool is a lead-generation funnel: it gives a quick "wow" moment, then hands the user off to the app.

---

## Stack

Fill this in before pasting to Claude Code: **[YOUR STACK HERE — e.g., React + Vite + Tailwind, or plain HTML/CSS/JS, or Next.js]**

- Route: `/readiness`
- Single-page component, mobile-first
- All scoring math runs in the browser — no backend needed
- Supabase used only for the optional email-capture field

---

## User Flow

Keep everything on one page. No multi-step wizard.

1. User lands on the page and sees the input form (3 fields)
2. User fills inputs and clicks **"Get my score"**
3. Short loading animation (~1.5 seconds) to build anticipation
4. Result screen appears with: animated score, verdict, 2 short recommendations, primary CTA, optional email field, "try again" link

---

## Inputs (3 fields)

Simplified from 4 fields to 3. The km/mi toggle is removed for v1 — default to km and add a small "using km" note under the form.

**1. Race distance**
- Type: Dropdown
- Options: 5K, 10K, Half Marathon, Marathon
- Default: Marathon
- Note: Ultra distance removed for v1 to keep scoring simpler

**2. Weeks until race**
- Type: Number input or slider
- Range: 1–52
- Default: 12

**3. Current weekly mileage (km)**
- Type: Number input
- Range: 0–200
- Default: 30
- On mobile: `inputmode="numeric"`

---

## Scoring Logic

Simplified from three sub-scores to two. We dropped the "longest run" input — for v1, volume and time-remaining give enough signal.

**Weights:**
- Volume Score: 70%
- Time Score: 30%

### Reference values

| Race | Recommended weekly km | Minimum weeks needed |
|---|---|---|
| 5K | 25 | 6 |
| 10K | 40 | 8 |
| Half Marathon | 55 | 12 |
| Marathon | 70 | 16 |

### Volume Score

```
volume_ratio = user_weekly_km / recommended_weekly_km
volume_score = min(100, volume_ratio * 100)
```

### Time Score

```
If weeks_remaining >= min_weeks:
    time_score = 100
Else:
    time_score = (weeks_remaining / min_weeks) * 100
```

### Final Score

```
readiness_score = round(
    (volume_score * 0.7) +
    (time_score * 0.3)
)
```

Cap at 100. Round to a whole number.

---

## Verdict Tiers

| Score | Title | Message | Color |
|---|---|---|---|
| 80–100 | On track | You're race-ready. Now sharpen the edges. | Green `#16a34a` |
| 55–79 | Almost there | Solid base. A focused block gets you to the line. | Yellow `#eab308` |
| 30–54 | Behind schedule | You can still make it, but the next [N] weeks need to count. | Orange `#f97316` |
| 0–29 | High risk | Race day is tight. Consider a shorter distance or a later race. | Red `#dc2626` |

*Note: In the "Behind schedule" tier, inject the user's actual weeks-remaining number into the message.*

---

## Personalized Recommendations

Show 2 short bullet recommendations on the result screen. Generate them based on which sub-score is weakest. Only show a bullet if that sub-score is below 70.

**If `volume_score < 70`:**
```
target = round(recommended_weekly_km * 0.65)
"You're running [user_km]km/wk. Aim for [target]km/wk over the next 4 weeks."
```

**If `time_score < 70`:**
```
"Race is in [weeks] weeks. Consider a shorter distance or a later race."
```

**If both sub-scores are above 70 (high score):**
```
"Lock in your peak with 2–3 quality sessions per week."
"Plan a 2-week taper before race day."
```

---

## Result Screen Layout

Single screen, mobile-first. From top to bottom:

- Page title: **RACE READINESS**
- Big animated circular score (SVG, fills from 0 to final number over ~1.2s)
- Verdict title + emoji (e.g., "Almost there 🟡")
- One-line verdict message
- Two horizontal bars: Volume sub-score and Time sub-score (animated to width)
- 2 personalized recommendation bullets
- Primary CTA button: **"Build my full plan in Orka →"**
- Optional email-capture row: input + "Send" button, labeled "Email me this result"
- Small text link: **"↻ Try again with different inputs"**

*Score circle and accent color should match the verdict tier color. Background of the result screen subtly tinted (~5% opacity) with the verdict color.*

---

## Primary CTA

- Button text: **"Build my full plan in Orka →"**
- Click action: Navigate to `[YOUR_APP_LINK]`, passing the result as URL params so the app can pre-fill:
  ```
  ?distance=marathon&weeks=12&score=72
  ```
- Fire an analytics event before navigation

---

## Optional Email Capture

- Single email field + "Send" button, smaller than the primary CTA
- On submit, POST to a Supabase table called `leads`

**Columns:**
- `email` (text)
- `tool_name` (text, value: `"readiness_score"`)
- `result_data` (jsonb — store all inputs, score, verdict)
- `created_at` (timestamptz, default `now()`)

- On success: show `"Sent! Check your inbox 📬"`
- **Never gate the result behind email.** Email is optional.

---

## Edge Cases

- **`weekly_mileage = 0`**: Show special verdict — *"Welcome to running! Orka is built for beginners — let's start with the basics."* Skip the standard tier.
- **`weeks_remaining <= 1`**: Cap `time_score` at 30 regardless of distance. Add note: *"Race week — focus on rest, not training."*
- **`weekly_mileage > 200`**: Inline validation: *"Whoa — make sure that's km, not steps."*

---

## Analytics Events

Fire these events (use whatever tool you have — Google Analytics, Plausible, PostHog, etc.):

- `readiness_quiz_started` — when the user changes any input
- `readiness_quiz_completed` — on result screen render (include score, distance, weeks)
- `readiness_cta_clicked` — on primary CTA click
- `readiness_email_submitted` — on email capture
- `readiness_retry_clicked` — on "Try again"

---

## Copy & Tone Guidelines

- Confident, not preachy. "You're behind schedule" — not "Unfortunately, you appear to be behind schedule."
- Use **you/your**. Never "users" or "runners."
- Lead with numbers: "30km/wk → 45km/wk" beats "increase your mileage."
- CTAs are outcome-focused: **"Build my plan"** not "Sign up."
- No exclamation marks except in success states.

---

## Design Notes

- Mobile-first. Test at 375px width.
- Touch targets minimum 44px.
- Use a clean sans-serif: Inter, Geist, or IBM Plex Sans.

**Verdict tier colors (modern palette, not traffic-light):**
- Green: `#16a34a`
- Yellow: `#eab308`
- Orange: `#f97316`
- Red: `#dc2626`

---

## Suggested File Structure (React)

```
/readiness
  ├── index.tsx              (page wrapper)
  ├── ReadinessForm.tsx      (input form)
  ├── ReadinessResult.tsx    (result screen)
  ├── ScoreCircle.tsx        (animated SVG circle)
  ├── SubScoreBar.tsx        (horizontal bar)
  ├── logic.ts               (all scoring math, pure functions)
  └── constants.ts           (distance + reference values)
```

Keep `logic.ts` pure — no React, no DOM. Easy to unit test.

---

## Acceptance Criteria

- Form validates inputs (no negative numbers, no empty fields)
- Score matches the formulas above (write 3 unit tests for the scoring function)
  - Example test: Marathon, 12 weeks, 30 km/wk → volume_score ≈ 43, time_score = 75, final ≈ 53
  - Example test: 10K, 8 weeks, 40 km/wk → volume_score = 100, time_score = 100, final = 100
  - Example test: Half, 4 weeks, 20 km/wk → volume_score ≈ 36, time_score ≈ 33, final ≈ 35
- Mobile-responsive at 375px, 768px, 1024px
- Result screen renders in under 2 seconds (including animation)
- Email capture writes successfully to Supabase
- Primary CTA passes result as URL params
- All analytics events fire correctly

---

*Build the math right and the layout working before tweaking animations.*

*Functional > pretty for v1.*

#### For V2
UPDATE: Race Readiness Score Tool

I'm updating the existing /readiness tool. Below are the changes from v1.
Keep everything else (layout, CTA, email capture, analytics, styling) the same
unless explicitly mentioned. Update logic.ts, constants.ts, and ReadinessForm.tsx —
ReadinessResult.tsx only needs minor changes for new recommendations.

---

## INPUT CHANGES

### REMOVE
- "Current weekly mileage (km)" field — delete entirely.

### REPLACE WITH (2 new fields)

**Field A: Longest single run in the last 2 weeks (km)**
- Type: slider
- Range: 0–50
- Default: 8
- Step: 1
- Label: "Longest run in the last 2 weeks"
- Helper text below slider: "km"
- Display current value next to the slider label as the user drags

**Field B: How many times per week do you currently run?**
- Type: button group (pill buttons, single-select)
- Options (display label → internal value):
  - "0"        → 0
  - "1–2"      → 1.5
  - "3–4"      → 3.5
  - "5+"       → 5
- Default: "3–4"
- Label: "Runs per week"
- Layout: horizontal pills, equal width, full row on mobile

### ADD NEW FIELD

**Field C: Goal type**
- Type: button group (pill buttons, single-select)
- Options (display label → internal value):
  - "Just finish"       → "finish"
  - "Beat my PR"        → "pr"
  - "Specific time goal" → "time"
  - "Podium / qualify"  → "podium"
- Default: "pr"
- Label: "What's your goal?"
- Layout: 2x2 grid on mobile, single row on desktop

### FINAL INPUT ORDER (top to bottom in the form)
1. Race distance (existing dropdown — unchanged)
2. Weeks until race (existing — unchanged)
3. Longest run in the last 2 weeks (NEW — Field A)
4. Runs per week (NEW — Field B)
5. Goal type (NEW — Field C)

Remove the "using km" note since it's now obvious from the slider unit.

---

## SCORING LOGIC CHANGES (update logic.ts)

### Compute estimated weekly volume internally
estimated_weekly_km = longest_run_km × runs_per_week × 0.6

This replaces the user-provided weekly mileage everywhere it was used.

### New sub-score: Consistency Score

Based on runs_per_week internal value:
- 0   → consistency_score = 0
- 1.5 → consistency_score = 40
- 3.5 → consistency_score = 80
- 5   → consistency_score = 100

### Updated Volume Score

Use estimated_weekly_km instead of user-entered weekly_km:
volume_ratio = estimated_weekly_km / recommended_weekly_km
volume_score = min(100, volume_ratio * 100)

Recommended_weekly_km table is unchanged:
- 5K: 25, 10K: 40, Half: 55, Marathon: 70

### Time Score
Unchanged from v1.

### New weights for final score
base_score = round(
(volume_score      * 0.40) +
(consistency_score * 0.30) +
(time_score        * 0.30)
)

### Apply goal modifier AFTER base score
goal_modifier:
"finish" → +10
"pr"     → 0
"time"   → -5
"podium" → -15
final_score = max(0, min(100, base_score + goal_modifier))

Cap at [0, 100]. Round to whole number.

---

## VERDICT TIERS — unchanged
Same tiers and colors as v1 (80+/55+/30+/<30).

---

## PERSONALIZED RECOMMENDATIONS — update logic

The result screen still shows 2 bullets. Generation rules are now:

**If consistency_score < 70** (highest priority — show first if triggered):
  "You're running [runs_per_week display label] times per week. Aim for 4+ runs/week to build consistency."

**If volume_score < 70:**
  target_long_run = round(recommended_weekly_km / 4)
  "Your longest run is [longest_run]km. Build it to [target_long_run]km over the next 4 weeks."

**If time_score < 70:**
  "Race is in [weeks] weeks. Consider a shorter distance or a later race."

**Goal-specific recommendation (always add ONE if there's room):**
  - If goal = "podium" AND final_score < 75:
    "Podium goals need consistent 5+ days/week training. Reassess your goal or push harder."
  - If goal = "time" AND volume_score < 80:
    "Time goals require strong volume. Lock in your weekly base before chasing splits."
  - If goal = "finish" AND final_score > 70:
    "You're more than ready to finish. Consider setting a stretch time goal."

Priority: show consistency rec first if triggered, then volume, then time. Cap at 2 bullets total. If the goal-specific rec is more relevant than a sub-score rec, swap.

**If everything is above 70 (high score):**
  Show:
  - "Lock in your peak with 2–3 quality sessions per week."
  - "Plan a 2-week taper before race day."

---

## EDGE CASES — update

**Replace existing edge case for weekly_mileage = 0:**
- If `runs_per_week = 0`: Show special verdict
  Title: "Welcome to running!"
  Message: "Orka is built for beginners. Let's start with the basics."
  Skip the standard tier display. CTA goes to a beginner-focused app section
  (or the standard app link with `?level=beginner`).

**New edge case:**
- If `longest_run = 0` AND `runs_per_week > 0`:
  Show inline validation under the slider: "Drag the slider to your longest recent run."

**Remove this edge case:** "weekly_mileage > 200" — no longer relevant.

**Keep this edge case:** "weeks_remaining <= 1" → cap time_score at 30.

**New edge case for podium goal:**
- If `goal = "podium"` AND `runs_per_week < 3.5`:
  Force max final score = 50, regardless of formula.
  Add note in verdict: "Podium goals require near-daily training. Adjust your goal in the app."

---

## URL PARAMS UPDATE

Update the primary CTA navigation params to include the new fields:
?distance=marathon&weeks=12&score=72&longest=15&runs_per_week=3.5&goal=pr

---

## SUPABASE EMAIL CAPTURE

Update `result_data` jsonb payload to include all new fields:
```json
{
  "race_distance": "marathon",
  "weeks_until_race": 12,
  "longest_run_km": 15,
  "runs_per_week": 3.5,
  "goal_type": "pr",
  "volume_score": 65,
  "consistency_score": 80,
  "time_score": 100,
  "base_score": 80,
  "goal_modifier": 0,
  "final_score": 80,
  "verdict_tier": "almost_there"
}
```

---

## ANALYTICS EVENTS

Update `readiness_quiz_completed` event payload to include:
- final_score
- race_distance
- weeks_until_race
- goal_type
- runs_per_week
- longest_run_km

Add ONE new event:
- `readiness_quiz_goal_selected` — fires when goal pill is clicked
  payload: { goal_type }
  (Useful to know which goal segments convert best.)

---

## UI / DESIGN NOTES

- Pill button styling: rounded corners, border in neutral gray when unselected,
  filled with brand accent color when selected, white text when selected.
- Slider: show a clear "8 km" or "15 km" value bubble above the thumb that
  moves with it.
- Don't add new colors. Reuse existing palette.
- Form should still feel like one screen — total visual length must stay under
  one viewport height on a 375px-wide phone.

---

## UPDATED UNIT TEST CASES

Replace v1 tests with these:

1. Marathon, 16 weeks, longest_run=20km, runs_per_week=3.5, goal="pr"
   → estimated_volume = 20 × 3.5 × 0.6 = 42
   → volume_score = round(42/70 * 100) = 60
   → consistency_score = 80
   → time_score = 100
   → base_score = round(60*0.4 + 80*0.3 + 100*0.3) = 24 + 24 + 30 = 78
   → goal_modifier = 0
   → final_score = 78 → "Almost there"

2. 10K, 8 weeks, longest_run=8km, runs_per_week=3.5, goal="finish"
   → estimated_volume = 8 × 3.5 × 0.6 = 16.8
   → volume_score = round(16.8/40 * 100) = 42
   → consistency_score = 80
   → time_score = 100
   → base_score = round(42*0.4 + 80*0.3 + 100*0.3) = 17 + 24 + 30 = 71
   → goal_modifier = +10
   → final_score = 81 → "On track"

3. Marathon, 4 weeks, longest_run=10km, runs_per_week=1.5, goal="podium"
   → estimated_volume = 10 × 1.5 × 0.6 = 9
   → volume_score = round(9/70 * 100) = 13
   → consistency_score = 40
   → time_score = 25
   → base_score = round(13*0.4 + 40*0.3 + 25*0.3) = 5 + 12 + 7.5 = 25
   → goal_modifier = -15
   → final_score = max(0, 25 - 15) = 10
   → BUT podium + runs_per_week<3.5 → max cap = 50 (no impact here since 10 < 50)
   → final = 10 → "High risk"

---

## ACCEPTANCE CRITERIA (UPDATED)

- All three new fields render and validate
- Old "weekly mileage" field is completely removed
- Scoring tests above pass
- Goal modifier applies correctly
- Edge cases (runs=0, podium guardrail) trigger as specified
- URL params and Supabase payload include all new fields
- Mobile form still fits within one viewport on 375px width
