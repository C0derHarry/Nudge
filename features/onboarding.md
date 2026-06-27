# Feature: Onboarding

**Goal:** take a fragile first-time user from app open to an *assigned* plan in under a minute, with zero plan-picking and zero account friction.

**Milestone:** MVP ([../tasks/milestone-1.md](../tasks/milestone-1.md))

## Principle

The user never chooses a plan from a list. They answer a few tappable questions and the app **assigns** one. Choosing is friction; being told is relief.

## Flow

1. **Welcome.** One line: *"We'll handle the plan. You just show up."* Single button: *Get started*.
2. **5–6 questions** (tappable choices only, no typing):
   - **Goal** — lose / tone / build / just move more
   - **Experience** — never really / used to / fairly active
   - **Days per week** — 2 / 3 / 4
   - **Equipment** — none / a few things at home / full gym
   - **Time per session** — 10 / 20 / 30 min
   - **Your why** (optional) — a short tappable reason, stored to resurface during nudges
3. **Assigning moment.** A brief, warm "Building your plan…" beat (sub-second; feels considered, not slow).
4. **Plan reveal.** One concrete plan shown as a result, not a menu: name, days/week, session length. Single button: *Start today's workout* (or *Set my schedule* as a secondary, low-emphasis option).
5. **No sign-up.** User proceeds as a guest. Account is offered much later, never here.

## Inputs / outputs

- **Input:** onboarding answers.
- **Output:** a persisted `Profile` + an active `PlanAssignment` (see [../docs/database.md](../docs/database.md)).
- **Engine:** `PlanSelector.select(answers)` — deterministic mapping of answers → plan id (see [workout-engine.md](workout-engine.md)).

## Rules & edge cases

- Every answer combination must map to a valid plan (no dead ends). A safe default plan exists for unusual combinations.
- "Equipment: none" always yields a fully bodyweight plan — removes the equipment excuse.
- Back is always available; progress is preserved if the app is closed mid-onboarding (resume where they left off).
- Re-running onboarding (from settings) reassigns without destroying history.

## Voice

Warm, brief, reassuring. Frames the questions as *us getting to know you so you don't have to think later*, not a quiz.

## Analytics

`onboarding_started`, `onboarding_step_completed` (per step), `onboarding_finished`, `plan_assigned`. Step-level instrumentation pinpoints the exact drop-off question.

## Success criteria

- ≥ X% of openers reach `plan_assigned`.
- Median time from open → plan reveal < 60s.
- No measurable drop-off spike on any single question.
