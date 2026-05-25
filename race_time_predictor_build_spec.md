# BUILD SPEC: Race Time Predictor Tool

*Simplified v1 — for Claude Code*

---

## Overview

A free interactive tool on the Orka landing page. The user enters a recent race time, picks a target race distance, and gets a predicted finish time with pace per km. The result page ends with a CTA to the Orka app for a training plan.

Orka is a running training-plan app. This tool is a lead-generation funnel: it gives a quick "wow" moment (a personalized prediction), then hands the user off to the app.

---

## Stack

Fill this in before pasting to Claude Code: **[YOUR STACK HERE — e.g., React + Vite + Tailwind, or plain HTML/CSS/JS, or Next.js]**

- Route: `/predictor`
- Single-page component, mobile-first
- All math runs in the browser — no backend needed
- Supabase used only for the optional email-capture field

---

## User Flow

Keep everything on one page. No multi-step wizard. Result updates live as inputs change.

1. User lands on the page and sees the input form (3 fields)
2. As the user fills inputs, the result calculates live below the form
3. Predicted time, pace per km, and a one-line context message appear
4. Below the result: primary CTA, optional email field, "try a different race" link

---

## Inputs (3 fields)

Simplified from the original — removed the km/mi toggle (default to km) and the advanced "weeks of training" slider (saved for v2).

**1. Recent race distance**
- Type: Dropdown
- Options: 5K, 10K, Half Marathon, Marathon
- Default: 10K

**2. Your finish time**
- Type: 3 separate number inputs for hours / minutes / seconds
- Hours: 0–10, Minutes: 0–59, Seconds: 0–59
- Default: 0h 50m 0s
- On mobile: `inputmode="numeric"` on each
- Note: avoid native `<input type="time">` — seconds support is inconsistent across browsers

**3. Target race distance**
- Type: Dropdown
- Options: 5K, 10K, Half Marathon, Marathon
- Default: Marathon

---

## Prediction Logic — Riegel's Formula

The standard race time prediction formula since 1981. Used by every major running calculator.

```
T2 = T1 × (D2 / D1) ^ 1.06

Where:
  T1 = known race time (seconds)
  D1 = known race distance (km)
  T2 = predicted time for target race (seconds)
  D2 = target race distance (km)
  1.06 = fatigue exponent (Riegel's constant)
```

### Distance constants (km)

| Race | Distance (km) |
|---|---|
| 5K | 5.0 |
| 10K | 10.0 |
| Half Marathon | 21.0975 |
| Marathon | 42.195 |

### Calculation steps

```
1. Convert user's input time to total seconds:
   T1 = (hours × 3600) + (minutes × 60) + seconds

2. Apply Riegel's formula to get predicted seconds:
   T2 = T1 × (D2 / D1) ^ 1.06

3. Convert T2 back to HH:MM:SS for display
   (drop hours if 0)

4. Calculate pace per km:
   pace_per_km_seconds = T2 / D2
   Format as MM:SS
```

---

## Result Display

The result block sits below the form and updates live as the user changes any input.

**Layout, top to bottom:**

- Label: **"YOUR PREDICTED TIME"** (small, uppercase, muted color)
- Big bold predicted time (e.g., `3:48:22`)
- Target race name underneath (e.g., `Marathon`)
- Divider line
- Pace per km: `5:24 /km`
- Small caption: `Based on your recent 10K in 50:00`
- One-line context message (see below)
- Primary CTA button: **"Beat this with Orka →"**
- Optional email-capture row: input + "Send" button, labeled "Email me my prediction"
- Small text link: **"↻ Try a different race"**

---

## Context Message

A one-line contextualizer below the predicted time. Makes the number feel meaningful instead of just a stat.

### For Marathon predictions

| Predicted Time | Message |
|---|---|
| Under 3:00:00 | Sub-3 territory — elite-amateur level |
| 3:00:00 – 3:30:00 | Boston Qualifier range |
| 3:30:00 – 4:00:00 | Sub-4 marathon — top 25% of finishers |
| 4:00:00 – 4:30:00 | Solid mid-pack performance |
| 4:30:00 – 5:30:00 | Comfortable finisher pace |
| Over 5:30:00 | Goal: cross the line strong |

### For Half Marathon predictions

| Predicted Time | Message |
|---|---|
| Under 1:30:00 | Sub-1:30 — strong performance |
| 1:30:00 – 1:45:00 | Top-quarter pace |
| 1:45:00 – 2:00:00 | Sub-2 half — solid territory |
| 2:00:00 – 2:30:00 | Mid-pack pace |
| Over 2:30:00 | Goal: cross the line strong |

### For 10K predictions

| Predicted Time | Message |
|---|---|
| Under 40:00 | Sub-40 — strong performance |
| 40:00 – 50:00 | Solid 10K pace |
| 50:00 – 1:00:00 | Mid-pack territory |
| Over 1:00:00 | Comfortable 10K pace |

### For 5K predictions

| Predicted Time | Message |
|---|---|
| Under 20:00 | Sub-20 — strong performance |
| 20:00 – 25:00 | Solid 5K pace |
| 25:00 – 30:00 | Mid-pack territory |
| Over 30:00 | Goal: cross the line strong |

---

## Primary CTA

- Button text: **"Beat this with Orka →"**
- Click action: Navigate to `[YOUR_APP_LINK]`, passing the prediction as URL params so the app can pre-fill:
  ```
  ?distance=marathon&predicted=13702&pace=324
  ```
  (predicted in seconds, pace per km in seconds)
- Fire an analytics event before navigation

---

## Optional Email Capture

- Single email field + "Send" button, smaller than the primary CTA
- On submit, POST to a Supabase table called `leads`

**Columns:**
- `email` (text)
- `tool_name` (text, value: `"time_predictor"`)
- `result_data` (jsonb — store inputs, predicted time, pace)
- `created_at` (timestamptz, default `now()`)

- On success: show `"Sent! Check your inbox 📬"`
- **Never gate the result behind email.** Email is optional.

---

## Edge Cases

- **Same-distance prediction** (e.g., 10K → 10K): Skip the prediction, show the input time with the label "Your current 10K time" and the pace breakdown only.
- **Predicting shorter from longer** (e.g., Marathon → 5K): Riegel still works mathematically but is less accurate. Show a small note: *"Predictions are most accurate going shorter to longer."*
- **Impossibly fast time** (e.g., sub-12-minute 5K): Inline validation: *"Please double-check your time."*
- **Empty / zero time**: Don't show the result block. Show *"Enter your time above to see your prediction."*

---

## Analytics Events

Fire these events (use whatever tool you have — Google Analytics, Plausible, PostHog, etc.):

- `predictor_quiz_started` — when the user changes any input
- `predictor_calculated` — when the prediction renders (include input distance, output distance, predicted seconds)
- `predictor_cta_clicked` — on primary CTA click
- `predictor_email_submitted` — on email capture
- `predictor_retry_clicked` — on "Try a different race"

---

## Copy & Tone Guidelines

- Frame predictions as **achievable goals**, not ceilings. "You're on track for 3:48" — not "Your maximum potential is 3:48."
- Use **you/your**. Never "users" or "runners."
- CTA emphasizes agency: **"Beat this with Orka"** not "Improve your time."
- No exclamation marks except in success states (`"Sent! 📬"`).
- Times are the hero of the result page — make them visually dominant.

---

## Design Notes

- Mobile-first. Test at 375px width.
- Touch targets minimum 44px.
- Use a clean sans-serif: Inter, Geist, or IBM Plex Sans.
- The predicted time should be the visually dominant element on the result block (large font, bold, lots of breathing room around it).
- Pace and context message in smaller, muted text.
- Subtle transition animation when the predicted time updates (e.g., 200ms fade).

---

## Suggested File Structure (React)

```
/predictor
  ├── index.tsx              (page wrapper)
  ├── PredictorForm.tsx      (input form)
  ├── PredictorResult.tsx    (result block)
  ├── logic.ts               (Riegel formula, time formatting — pure functions)
  └── constants.ts           (distances, context message thresholds)
```

Keep `logic.ts` pure — no React, no DOM. Easy to unit test.

---

## Acceptance Criteria

- Form validates inputs (no negative numbers, no all-zero time)
- Riegel formula matches expected outputs (write 3 unit tests for `predictTime()`)
  - Example test: 10K in 50:00 → Marathon prediction ≈ 3:53:00
  - Example test: 5K in 25:00 → 10K prediction ≈ 52:00
  - Example test: Half in 1:45:00 → Marathon prediction ≈ 3:38:00
- Result updates live as inputs change (no "Calculate" button)
- Mobile-responsive at 375px, 768px, 1024px
- Email capture writes successfully to Supabase
- Primary CTA passes prediction as URL params
- All analytics events fire correctly

---

*Build the math right and the layout working before tweaking animations.*

*Functional > pretty for v1.*
