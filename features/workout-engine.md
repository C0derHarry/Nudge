# Feature: Workout Engine

**Goal:** decide *what the user does next* — and how it gets harder over time — using **deterministic rules, no AI**. The engine is the brain that lets the UI always present "one clear next action."

**Milestone:** core in MVP; adaptive progression in V1 ([../tasks/milestone-1.md](../tasks/milestone-1.md), [../tasks/milestone-2.md](../tasks/milestone-2.md))

## Responsibilities

1. **Plan selection** — map onboarding answers → a concrete plan.
2. **Next-session derivation** — given the active plan + history, produce the exact session for today.
3. **Progression** — adjust difficulty over time from completion + simple feedback.
4. **Swaps** (V1) — substitute an exercise for an equivalent without breaking the plan.

## Content model

Plans and exercises are **versioned bundled JSON** (read-only reference content — see [../docs/database.md](../docs/database.md)). A plan is an ordered set of *blocks*; each block references exercises with reps/time/rest.

```
Plan
 ├─ goal, level, days_per_week, equipment, session_minutes, version
 └─ blocks[]
      └─ { exerciseId, sets, reps|seconds, rest }
```

## Plan selection (deterministic)

`PlanSelector.select(answers) → planId`

- A lookup/rules table maps (goal × level × days × equipment × time) to a plan id.
- Every combination resolves to a valid plan; a safe default covers gaps.
- Pure function — same answers always yield the same plan (testable, explainable).

## Next-session derivation

`ProgressionEngine.nextSession(assignment, history) → Session`

- Uses `current_position` on the assignment to pick the next block-set in the plan's rotation.
- Skips/repeats are handled gracefully: a missed day does **not** advance difficulty (consistency, not punishment).
- Output is a fully specified `Session` the player can run with no further decisions.

## Progression rules (V1, deterministic)

Per-exercise progression driven by the user's post-set feedback (`easy` / `ok` / `hard`) and completion:

| Signal over recent sessions | Adjustment |
|---|---|
| Consistently `easy` + completed | +1 rep or +time, then add a set at a threshold |
| Mostly `ok` | hold steady |
| `hard` or incomplete | ease back one step |
| Returning after a lapse | start *below* last level ("an easy one to ease in") |

- Progression is **monotonic-friendly**: it never jumps in ways that surprise or discourage.
- All thresholds are constants tunable via OTA (so we can tune adherence without a store release).

## Swaps (V1)

`ProgressionEngine.swap(exerciseId) → exerciseId` — choose an equivalent by matching muscle group + equipment, preserving the block's intent.

## Why no AI (MVP/V1)

Per [../docs/decisions.md](../docs/decisions.md) ADR-002: deterministic rules are offline, fast, testable, and explainable. Predictability is a *feature* for a fragile user — surprises erode trust. AI-driven adaptation is a Future item, evaluated only after retention is proven.

## Testing

- Pure functions → exhaustive unit tests across answer combinations and history sequences.
- Golden tests: a fixed history must always yield the same session/progression.

## Analytics

`session_completed`, set-level feedback distribution, progression step events — used to tune thresholds.
