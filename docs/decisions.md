# Architecture Decision Records (ADRs)

A running log of significant product and engineering decisions, with context and consequences. Newest at the bottom. Status: `Accepted` unless noted.

---

## ADR-001 — Reduce friction, don't track
**Status:** Accepted · Phase 1

**Context.** Our lead user is motivated but fragile and quits at the slightest inconvenience. Tracking apps assume discipline the user lacks.

**Decision.** Build an *opinionated, zero-decision, forgiving* app whose job is to reduce friction and protect motivation — not to be a comprehensive tracker.

**Consequences.** Drives every later decision: the app assigns plans, shows one action at a time, and centralizes lapse handling. We will *not* compete on exercise-library size or data richness.

---

## ADR-002 — No AI in the MVP
**Status:** Accepted · Phase 1

**Context.** "Adaptive" guidance could be AI- or rules-driven. AI adds cost, latency, online dependency, and unpredictability.

**Decision.** All MVP/V1 adaptation uses a **deterministic TypeScript rules engine**. AI is a *Future* item only.

**Consequences.** Adaptation is offline, testable, and explainable. Engine logic must be authored by hand. Revisit when retention is proven and AI clearly adds value.

---

## ADR-003 — Free now, monetize in V2
**Status:** Accepted · Phase 1

**Context.** Pre-revenue; the on-ramp must be frictionless for a fragile audience.

**Decision.** No paywall in MVP/V1. Monetize *depth/breadth* in V2 (advanced plans, community, premium audio, integrations) — never the core loop.

**Consequences.** MVP optimizes purely for retention metrics. Revenue infrastructure deferred.

---

## ADR-004 — React Native + Expo
**Status:** Accepted · Phase 1

**Context.** Need both stores, a small team, and faster-than-store-review iteration on copy/nudges.

**Decision.** React Native + Expo + TypeScript, with EAS + OTA updates.

**Consequences.** Single codebase; OTA lets us tune motivation overnight. Some native-perf ceiling accepted; chosen over Flutter (talent/web reuse) and native (cost).

---

## ADR-005 — Local-first, offline-capable, no backend in MVP
**Status:** Accepted · Phase 1

**Context.** Gyms have poor signal; we defer accounts to cut onboarding friction.

**Decision.** SQLite (structured) + MMKV (fast state) + bundled versioned JSON content. No network required for the core loop. Supabase introduced only in V1/V2.

**Consequences.** Workouts always work offline. Sync complexity deferred; when added, local-first last-write-wins with the device authoritative for the active session.

---

## ADR-006 — Defer account creation (guest-first)
**Status:** Accepted · Phase 1

**Context.** Sign-up walls are a top onboarding drop-off point.

**Decision.** Users start as guests and reach a completed workout before any account prompt. Optional sign-in later; guest data (incl. streak) migrates without loss.

**Consequences.** Higher activation; we must handle local→cloud data migration carefully in V2.

---

## ADR-007 — Never punish a lapse (forgiveness mechanic)
**Status:** Accepted · Phase 1

**Context.** Broken streaks trigger the "what-the-hell effect" and abandonment — the exact failure mode of our audience.

**Decision.** Streaks include **grace days** and **streak freeze**; lapse handling is centralized in the Motivation engine and the `streak` record is its single source of truth. Return states use neutral-warm copy, never red/alarm or "you missed N days."

**Consequences.** Streak logic cannot be duplicated in UI. Forgiveness budget is a tunable product lever (OTA-adjustable).

---

## ADR-008 — Nutrition is deliberately lightweight
**Status:** Accepted · Phase 1

**Context.** Calorie counting is high-friction and a known quit trigger.

**Decision.** Nutrition (V1) provides **deterministic daily targets + simple suggestions**, not a logging grind or large food database.

**Consequences.** Lower accuracy than dedicated trackers, accepted in exchange for adherence. Optional logging may arrive in V2.

---

## ADR-009 — Music/audio as a motivation lever
**Status:** Proposed · targeted V1

**Context.** Energy and ritual at session start improve follow-through; audio is a cheap, strong motivator.

**Decision.** Integrate session audio (hype intro, optional music service link, audio cues) — see [../features/music.md](../features/music.md). Detailed approach (licensed vs. service integration) to be decided before V1.

**Consequences.** Possible licensing/integration complexity; revisit and promote to Accepted with a chosen approach.

---

> Add a new ADR for any decision that is costly to reverse or that future contributors would otherwise have to reverse-engineer.
