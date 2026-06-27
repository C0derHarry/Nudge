# Ember — working title

> *"We'll handle the plan. You just show up."*

A mobile fitness app for **the Serial Restarter** — people who genuinely want to change but quit at the first inconvenience. The product's job is to **remove friction and protect motivation**, not to track workouts. Every screen answers one question: *what do I do right now?*

## What makes it different

Most fitness apps are passive ledgers that demand the discipline our user doesn't have. Ember is the opposite:

- **Opinionated** — it picks the plan *for* you. No browsing, no choosing.
- **Zero-decision** — one clear next action per screen; no in-workout choices.
- **Forgiving** — lapses are expected and absorbed (grace days / streak freeze). A missed day is *never* a reset or a guilt trip.
- **Motivation-engineered** — small wins, visible momentum, gentle nudges.

## Status

**Phase 1 — Product & documentation foundation.** No application code yet. This repository currently contains the product definition, roadmap, technical vision, feature specs, and milestone task lists.

## Product decisions locked

| Decision | Choice |
|---|---|
| Monetization | Free now; optimize for retention; monetize in V2 |
| AI | None in MVP — deterministic rules engine. AI is a *Future* item |
| Primary audience | The motivated-but-fragile "Serial Restarter" |
| Platform | Cross-platform mobile (React Native + Expo + TypeScript) |

## Documentation map

### `docs/` — product & engineering foundation
| File | Purpose |
|---|---|
| [vision.md](docs/vision.md) | Problem, audience, naming, brand, user journey |
| [roadmap.md](docs/roadmap.md) | MVP / V1 / V2 / Future + monetization |
| [tech-stack.md](docs/tech-stack.md) | Technology choices with justification |
| [architecture.md](docs/architecture.md) | System architecture, layers, data flow |
| [database.md](docs/database.md) | Local-first data model & schema |
| [api.md](docs/api.md) | Local repositories now; backend API (future) |
| [ui-guidelines.md](docs/ui-guidelines.md) | Color, type, components, voice, a11y |
| [decisions.md](docs/decisions.md) | Architecture Decision Records (ADRs) |

### `features/` — feature specifications
| File | Purpose |
|---|---|
| [onboarding.md](features/onboarding.md) | First-run flow → assigned plan |
| [workout-engine.md](features/workout-engine.md) | Deterministic plan & progression engine |
| [nutrition.md](features/nutrition.md) | Friction-free nutrition guidance (V1) |
| [motivation.md](features/motivation.md) | Streaks, forgiveness, nudges, celebrations |
| [progress.md](features/progress.md) | Consistency-first progress views |
| [music.md](features/music.md) | Audio & music to drive session energy |

### `tasks/` — delivery milestones
| File | Purpose |
|---|---|
| [milestone-1.md](tasks/milestone-1.md) | MVP build |
| [milestone-2.md](tasks/milestone-2.md) | Version 1 |
| [milestone-3.md](tasks/milestone-3.md) | Version 2 |

## Naming

Working title is **Ember** (the small glow of motivation you keep alive). Shortlist: **Nudge, Ember, Momentum, Onward, Stride**. See [vision.md](docs/vision.md#naming) for the full list and rationale.
