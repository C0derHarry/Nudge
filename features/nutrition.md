# Feature: Nutrition

**Goal:** give helpful nutrition guidance **without** the high-friction calorie-counting grind that makes fragile users quit.

**Milestone:** V1 ([../tasks/milestone-2.md](../tasks/milestone-2.md)) · not in MVP

## Principle

Calorie logging is one of the most reliable quit triggers in fitness apps. We deliberately **do not** ship a food-database logging treadmill in V1. Instead we give a *clear, deterministic target* and a few *easy decisions removed* — consistent with ADR-008 ([../docs/decisions.md](../docs/decisions.md)).

## V1 scope — "Nutrition-lite"

1. **Deterministic daily targets.** From profile data (goal, activity, basic body inputs), `NutritionEngine.dailyTargets(profile)` computes a simple daily calorie estimate and a basic protein/carb/fat split. No AI, no per-meal logging required.
   - Standard formula (e.g. Mifflin–St Jeor + activity factor + goal adjustment). Explainable and offline.
2. **A few easy suggestions.** A small, curated set of simple meal/snack ideas that fit the target — *decision removal*, not a recipe database.
3. **One gentle daily note**, not a tracker: e.g. *"Aim for a palm of protein at each meal today."* Habit-shaping over precision.

## Explicitly out of scope (V1)

- Barcode scanning, exhaustive food databases, gram-level logging.
- Macro micromanagement.

These add friction disproportionate to their benefit for our audience. Optional logging and recipes are a **V2** consideration only if data shows demand without harming retention.

## Data

`nutrition_target` row (see [../docs/database.md](../docs/database.md)): `daily_calories`, `protein_g`, `carbs_g`, `fat_g`, `generated_at`. Regenerated when profile changes.

## Voice

Encouraging, approximate, never clinical. *"Roughly this much. Close enough is great."* We optimize for adherence, not accuracy.

## Success criteria

- Nutrition feature engagement does **not** correlate with increased churn (the guardrail metric — if it adds friction, we cut it).
- Users who view targets show equal or better workout retention.
