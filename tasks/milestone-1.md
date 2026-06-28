# Milestone 1 — MVP: "Show up and finish"

**Theme:** a guest user goes from first open to a completed first workout in under 3 minutes, fully offline, and is nudged back for session two. Free. No AI. No backend.

**Exit criteria**
- Guest (no account) can complete onboarding → assigned plan → finished workout offline.
- Streak starts and survives a missed day (forgiveness works).
- Retention funnel is instrumented end-to-end.

---

## Workstreams & tasks

### 0. Project foundation
- [x] Initialize Expo + TypeScript project; navigation (Expo Router).
- [x] Set up linting, formatting, testing harness.
- [x] Theme tokens (color/type/spacing) per [../docs/ui-guidelines.md](../docs/ui-guidelines.md).
- [x] EAS build pipeline + OTA updates configured.

### 1. Data layer (local-first)
- [x] SQLite schema + migrations for `profile`, `plan_assignment`, `sessions`, `session_logs`, `set_logs`, `streak` ([../docs/database.md](../docs/database.md)).
- [x] MMKV store for fast state (active session, settings, flags).
- [x] Repository interfaces ([../docs/api.md](../docs/api.md)).
- [x] Bundled versioned JSON: 8 bodyweight/minimal-equipment plans + 15 exercises (with cues).

### 2. Onboarding ([../features/onboarding.md](../features/onboarding.md))
- [x] Welcome screen + 6 tappable questions; resumable mid-flow (MMKV).
- [x] `PlanSelector.select(answers)` deterministic mapping (every combo → valid plan; safe default).
- [x] Plan-reveal screen with animated entrance (assigned, not a menu).
- [x] Guest profile + active assignment persisted. No sign-up.

### 3. Workout engine ([../features/workout-engine.md](../features/workout-engine.md))
- [x] `ProgressionEngine.nextSession(assignment, history)` → concrete session.
- [x] Missed-day handling: no difficulty advance on skip (position cursor only advances on completion).
- [x] Unit/golden tests: 34 tests passing across all answer + history combinations.

### 4. Today + Workout player
- [x] **Today** screen: single session card + one Start button; comeback copy on return.
- [x] Guided player: per-step demo placeholder, cues, rest timers, auto-advance; zero in-session choices.
- [x] Post-set feedback capture (`easy`/`ok`/`hard`) stored for later progression.
- [x] Complete → write logs → `SessionCompleted` → streak update → celebration pending flag.

### 5. Motivation ([../features/motivation.md](../features/motivation.md))
- [x] Celebration overlay on completion (animated glow + milestone copy).
- [x] Streak with **grace days** (1/week) + **streak freeze**; centralized in MotivationEngine; neutral-warm return copy.
- [x] Local reminder/nudge scheduling (Expo Notifications); 23h frequency cap; invitational copy.

### 6. Progress ([../features/progress.md](../features/progress.md))
- [x] Consistency view: streak, 28-day activity heatmap (neutral — no red for gaps).
- [x] Win history (recent sessions list).
- [x] Lifetime totals (workouts + minutes).

### 7. Analytics & instrumentation
- [x] Offline event queue (MMKV) + flush interface implemented.
- [x] All funnel events instrumented: onboarding steps, `plan_assigned`, `first_session_started/completed`, `session_completed`, streak/forgiveness/nudge events.
- [ ] **Pending:** wire real PostHog/Amplitude key (`ANALYTICS_ENABLED = false` in `src/services/AnalyticsService.ts`).

### 8. Polish & ship
- [x] Light/dark warm theming from day one (`useTheme()` hook throughout).
- [x] Accessibility: screen-reader labels on all interactive elements, `accessibilityLiveRegion` on timers, `accessibilityViewIsModal` on celebration.
- [x] Empty/return states ("Welcome back" copy; never red/alarm for lapses).
- [ ] **Pending:** real icon/splash/notification-icon assets in `assets/` (placeholders referenced; EAS will need them before a store build).
- [ ] **Pending:** TestFlight/Play internal testing build (run `eas build --platform ios --profile preview`).

---

## Implementation notes (2026-06-27)

**Assumptions:**
- Plan content ships as version `1`; `plan_assignment.plan_version` snapshots it so OTA updates to content don't silently change an in-flight program.
- 8 bodyweight plans cover all (experience × days_per_week) combinations. Equipment and goal shape description/copy but do not differentiate plans in MVP (all plans are bodyweight). Goal differentiation deferred to V1.
- Demo assets are referenced by path string (`exercises/push-up.gif`); actual media files are not bundled yet. The player shows the path as a placeholder until assets are added.
- `ANALYTICS_ENABLED = false` — events queue locally but do not transmit. Flip to `true` and set the API key once a PostHog/Amplitude project is created.
- `eas.json` EAS project ID and Apple/Google credentials are placeholders; fill before first EAS build.
- Streak grace budget is 1 per fresh-start (not auto-refilling weekly yet). Refill logic deferred to V1 once analytics validate the right cadence.
- The `why` question stores the option `value` string (e.g., `'more-energy'`), not the display label. Nudge copy using `why` is prepared in `NotificationService` but full personalization is a V1 task.

**Stack confirmed:** Expo SDK 52 · React Native 0.76 · expo-router 4 · expo-sqlite 15 · react-native-mmkv 3 · Zustand 5 · expo-notifications.

---

**Out of scope (later):** nutrition, adaptive progression, music/audio, accounts/sync, social, monetization.
