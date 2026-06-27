# Milestone 1 — MVP: "Show up and finish"

**Theme:** a guest user goes from first open to a completed first workout in under 3 minutes, fully offline, and is nudged back for session two. Free. No AI. No backend.

**Exit criteria**
- Guest (no account) can complete onboarding → assigned plan → finished workout offline.
- Streak starts and survives a missed day (forgiveness works).
- Retention funnel is instrumented end-to-end.

---

## Workstreams & tasks

### 0. Project foundation
- [ ] Initialize Expo + TypeScript project; navigation (Expo Router).
- [ ] Set up linting, formatting, testing harness.
- [ ] Theme tokens (color/type/spacing) per [../docs/ui-guidelines.md](../docs/ui-guidelines.md).
- [ ] EAS build pipeline + OTA updates configured.

### 1. Data layer (local-first)
- [ ] SQLite schema + migrations for `profile`, `plan_assignment`, `sessions`, `session_logs`, `set_logs`, `streak` ([../docs/database.md](../docs/database.md)).
- [ ] MMKV store for fast state (active session, settings, flags).
- [ ] Repository interfaces ([../docs/api.md](../docs/api.md)).
- [ ] Bundled versioned JSON: a starter set of bodyweight/minimal-equipment plans + exercises (with demo assets + cues).

### 2. Onboarding ([../features/onboarding.md](../features/onboarding.md))
- [ ] Welcome screen + 5–6 tappable questions; resumable mid-flow.
- [ ] `PlanSelector.select(answers)` deterministic mapping (every combo → valid plan; safe default).
- [ ] Plan-reveal screen (assigned, not a menu).
- [ ] Guest profile + active assignment persisted. No sign-up.

### 3. Workout engine ([../features/workout-engine.md](../features/workout-engine.md))
- [ ] `ProgressionEngine.nextSession(assignment, history)` → concrete session.
- [ ] Missed-day handling: no difficulty advance on skip.
- [ ] Unit/golden tests across answer + history combinations.

### 4. Today + Workout player
- [ ] **Today** screen: single session card + one Start button.
- [ ] Guided player: per-step demo, cues, rest timers, auto-advance, encouragement; zero in-session choices.
- [ ] Post-set feedback capture (`easy`/`ok`/`hard`) stored for later progression.
- [ ] Complete → write logs → emit `SessionCompleted`.

### 5. Motivation ([../features/motivation.md](../features/motivation.md))
- [ ] Celebration moment on completion.
- [ ] Streak with **grace days** + **streak freeze**; centralized in Motivation engine; neutral-warm return copy.
- [ ] Local reminder/nudge scheduling (Expo Notifications); frequency-capped, invitational copy.

### 6. Progress ([../features/progress.md](../features/progress.md))
- [ ] Consistency view (completed count, streak, neutral active-day calendar).
- [ ] Win history + lifetime totals.

### 7. Analytics & instrumentation
- [ ] PostHog/Amplitude wired; offline event queue + flush.
- [ ] Funnel events: onboarding steps, `plan_assigned`, `first_session_started/completed`, `session_completed`, streak/forgiveness/nudge events.

### 8. Polish & ship
- [ ] Light/dark warm theming; accessibility pass (AA contrast, screen-reader labels, reduced motion).
- [ ] Empty/return states ("welcome back," never "you missed N days").
- [ ] Store assets + TestFlight/Play internal testing build.

---

**Out of scope (later):** nutrition, adaptive progression, music/audio, accounts/sync, social, monetization.
