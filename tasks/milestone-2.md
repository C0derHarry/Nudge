# Milestone 2 — Version 1: "Keep it adapting"

**Theme:** the plan gets smarter on its own (deterministic), light nutrition guidance arrives, audio raises session energy, and re-engagement gets sharper. Still free, still no AI, still no paywall.

**Prerequisite:** Milestone 1 shipped with retention instrumented.

**Exit criteria**
- D30 retention materially above the MVP baseline.
- Users progress through difficulty without manual configuration.
- Nutrition-lite ships without correlating to churn (guardrail).

---

## Workstreams & tasks

### 1. Adaptive progression ([../features/workout-engine.md](../features/workout-engine.md))
- [ ] Implement deterministic progression rules from completion + `easy`/`ok`/`hard` feedback.
- [ ] "Ease back in" after a lapse (serve an easier session).
- [ ] OTA-tunable thresholds (constants adjustable without store release).
- [ ] Golden tests for progression sequences.

### 2. Plan flexibility
- [ ] Expanded plan library (home / gym / more goals & levels).
- [ ] Swap-an-exercise (`swap` by muscle group + equipment).
- [ ] Schedule customization (change days/time without losing progress).

### 3. Nutrition-lite ([../features/nutrition.md](../features/nutrition.md))
- [ ] `NutritionEngine.dailyTargets(profile)` deterministic targets (Mifflin–St Jeor + activity + goal).
- [ ] `nutrition_target` persistence; regenerate on profile change.
- [ ] Curated simple meal/snack suggestions + one gentle daily note.
- [ ] Guardrail metric: nutrition engagement vs. churn.

### 4. Music & audio ([../features/music.md](../features/music.md))
- [ ] Decide ADR-009 approach (recommend: BYO music + voice cues for V1).
- [ ] Session intro cue + spoken coaching cues sequenced by the player.
- [ ] Audio-session/ducking config (iOS & Android); bundled offline cue audio.
- [ ] Settings: voice cues on/off, ducking on/off; visual equivalents for all cues.

### 5. Re-engagement
- [ ] Smarter (rules-based) reminder timing from past activity windows.
- [ ] Habit-stacking prompts.
- [ ] Use onboarding "why" in nudges.

### 6. Accountability (optional, opt-in)
- [ ] Buddy linking + share-your-streak (lightweight; no full social graph yet).

### 7. Progress depth ([../features/progress.md](../features/progress.md))
- [ ] Gentle trend view + behavior milestone badges (incl. comeback badge).
- [ ] Opt-in per-exercise progression detail.

---

**Out of scope (V2):** monetization, community/leaderboards, wearable integrations, cloud sync/accounts, premium audio.
