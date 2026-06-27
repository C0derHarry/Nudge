# Feature: Progress

**Goal:** show progress in a way that *reinforces consistency and effort*, not one that exposes how far behind a fragile user feels.

**Milestone:** basic in MVP ([../tasks/milestone-1.md](../tasks/milestone-1.md)); richer in V1/V2

## Principle

Progress framing can motivate or demotivate. For our audience, **consistency is the headline, not performance.** We celebrate *showing up* before *getting stronger*, because showing up is the behavior we need to build first.

## MVP scope

- **Consistency view** — workouts completed, current streak, a simple calendar/heatmap of active days. Gaps are shown neutrally (no red, no "missed").
- **Win history** — a light, scannable list of completed sessions ("Day 5 · Full Body · 20 min").
- **Lifetime totals** — total workouts, total minutes moved. Small numbers grow visibly, which feels good early.

## V1 additions

- **Trend, gently** — completion rate over weeks; simple "you're moving more than last month" framing.
- **Per-exercise progression** surfaced lightly (more reps/time over time) — opt-in detail, never the default screen.
- **Milestone badges** for behavior (first week, first 10 workouts, first comeback after a lapse — *comebacks are celebrated, not hidden*).

## V2 additions

- Body/health metrics via **Apple Health / Google Fit** integration.
- Optional measurements/photos (private, opt-in).
- Richer charts for users who want depth.

## What we avoid

- Leading with performance metrics or comparisons that make a beginner feel inadequate.
- Red "decline" framing on dips.
- Surfacing absence as failure — gaps are neutral, comebacks are wins.

## Data

Derived from `sessions` / `session_logs` / `streak` (see [../docs/database.md](../docs/database.md)). No new core tables in MVP.

## Voice

Affirming and concrete: *"You've shown up 5 times. That's the whole game."*

## Success criteria

- Viewing progress correlates with **higher** return rates (if it ever correlates with churn, we re-frame it).
- The "comeback" badge measurably improves post-lapse retention.
