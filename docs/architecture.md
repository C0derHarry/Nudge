# Architecture

> High-level system architecture for the MVP. Detail will deepen as features land; treat this as the directional blueprint, not a final spec.

## Principles

1. **Local-first.** The app is fully functional offline. The network is an enhancement (analytics, later sync), never a requirement for the core loop.
2. **Deterministic core.** Plan selection and progression are pure, testable functions — no AI, no hidden state.
3. **One clear next action.** The architecture surfaces a single "what's next" to the UI at all times.
4. **Forgiving by construction.** Streak/lapse logic is centralized so "never shame a lapse" is enforced in one place, not scattered across screens.

## Layered overview

```
┌─────────────────────────────────────────────┐
│  UI Layer (React Native screens/components)  │
│  onboarding · today · player · progress      │
└───────────────┬─────────────────────────────┘
                │ reads view-models / dispatches intents
┌───────────────▼─────────────────────────────┐
│  State Layer (Zustand stores)                │
│  session · streak · settings · onboarding    │
└───────────────┬─────────────────────────────┘
                │ calls
┌───────────────▼─────────────────────────────┐
│  Domain Layer                                │
│  ┌─────────────┐  ┌────────────────────────┐ │
│  │ Plan/Progression │ Motivation engine    │ │
│  │ rules engine     │ (streak, forgiveness,│ │
│  │ (deterministic)  │  nudges, rewards)    │ │
│  └─────────────┘  └────────────────────────┘ │
└───────────────┬─────────────────────────────┘
                │ via repositories
┌───────────────▼─────────────────────────────┐
│  Data Layer                                  │
│  SQLite (history/logs) · MMKV (fast state)   │
│  Versioned JSON content (plans/exercises)    │
└───────────────┬─────────────────────────────┘
                │ (optional, deferred)
┌───────────────▼─────────────────────────────┐
│  Services: Notifications · Analytics ·       │
│  Supabase sync (V1/V2)                       │
└─────────────────────────────────────────────┘
```

## Modules

| Module | Responsibility |
|---|---|
| `features/onboarding` | Collect 5–6 answers → produce a `PlanAssignment` |
| `engine/` | Pure plan-selection & progression rules; "next session" derivation |
| `features/motivation` | Streak math, forgiveness rules, nudge scheduling, celebration triggers |
| `features/player` | Drive a session step-by-step; emit completion events |
| `data/repositories` | Read/write profile, sessions, logs, streaks; load content |
| `services/notifications` | Schedule/cancel local reminders |
| `services/analytics` | Funnel + retention events |

## Core data flow — first workout

1. Onboarding answers → `PlanSelector.select(answers)` → `PlanAssignment` persisted (SQLite) + cached (MMKV).
2. **Today** reads `ProgressionEngine.nextSession(assignment, history)` → a concrete `Session`.
3. Player runs the `Session`; on finish emits `SessionCompleted`.
4. `MotivationEngine` consumes `SessionCompleted` → updates streak, fires celebration, schedules the next nudge.
5. Analytics records each funnel step; nothing blocks on the network.

## Offline & sync strategy

- **MVP:** entirely on-device. Analytics events queue and flush opportunistically.
- **V1/V2:** introduce Supabase. Sync is **local-first with last-write-wins** on simple records (profile, logs); the on-device store stays the source of truth for the active session so a dropped connection never interrupts a workout.

## Key cross-cutting rule

All streak and lapse handling routes through the **Motivation engine** so the "never punish a lapse" guarantee (grace days, freeze) is implemented once. See [motivation.md](../features/motivation.md).

## Related docs
- Data model: [database.md](database.md)
- Interfaces & future backend: [api.md](api.md)
- Engine detail: [../features/workout-engine.md](../features/workout-engine.md)
- Decisions & trade-offs: [decisions.md](decisions.md)
