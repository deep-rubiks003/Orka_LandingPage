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
