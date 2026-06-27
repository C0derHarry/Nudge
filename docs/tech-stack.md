# Technology Stack

Every choice below is filtered through two constraints from the product: **the MVP must work offline, with no account and no AI**, and **we must iterate on motivation/copy faster than an app-store review cycle allows.**

## Summary

| Layer | Choice | One-line reason |
|---|---|---|
| App framework | **React Native + Expo** | One codebase for iOS+Android; OTA updates |
| Language | **TypeScript** | Type safety for the rules engine and data layer |
| Local structured data | **SQLite** (`expo-sqlite` / WatermelonDB) | Offline workouts & history |
| Local key-value | **MMKV** | Fast app/session state |
| Plan/exercise content | **Versioned bundled JSON** | No backend needed; deterministic |
| Adaptation | **TypeScript rules engine** | No AI in MVP; inspectable |
| State | **Zustand** (+ React Query later) | Lightweight; remote-ready |
| Notifications | **Expo Notifications** | Local reminders, no backend |
| Analytics | **PostHog / Amplitude** (free tier) | Measure retention/friction from day one |
| Backend (deferred) | **Supabase** | Postgres + Auth + Storage when sync arrives |
| CI/CD | **EAS Build/Submit** + Expo OTA | Ship fast |

## Detailed justification

### React Native + Expo (over Flutter / native)
- One TypeScript codebase ships to both stores — essential for a small, fast-learning team.
- **OTA updates** let us tweak motivational copy, nudges, and plan data *without* an app-store review. When retention is the entire thesis, the ability to A/B and fix wording overnight is a first-class requirement.
- Chosen over **Flutter** primarily for JS/TS talent availability and future web reuse; over **native Swift/Kotlin** because two native codebases are too slow/expensive this early.

### TypeScript
Type safety reduces bugs and — critically — keeps the **deterministic rules engine** (progression, plan selection) maintainable and testable.

### Local-first data (SQLite + MMKV)
Because the MVP **defers accounts** and workouts must run with **no signal** (gyms have poor connectivity), all data lives on-device:
- **SQLite** (`expo-sqlite`, optionally WatermelonDB for reactive queries) for structured data: profile, plans, sessions, logs, streaks.
- **MMKV** for fast, simple key-value state (current session, flags, settings).
- No network call is required to complete a workout.

### Content as versioned JSON + rules engine
Plans and exercises ship as **bundled, versioned JSON** (later remotely fetchable). A small **deterministic rules engine in TypeScript** handles progression and adaptation. **No AI in the MVP** — adaptation is explainable, debuggable, and works offline. See [workout-engine.md](../features/workout-engine.md).

### State management
**Zustand** for lightweight global state now; add **React Query** when remote data (Supabase) arrives in V1/V2.

### Notifications
**Expo Notifications** delivers gentle local reminders with no backend dependency — the nudge system works entirely on-device in the MVP. See [motivation.md](../features/motivation.md).

### Analytics
**PostHog or Amplitude** (free tier) from day one. Retention and drop-off *are* the thesis, so we instrument the funnel (onboarding step completion, first-workout completion, return rates) before anything else. Privacy-friendly configuration; no PII required for guest users.

### Backend — deferred to V1/V2 (Supabase)
We intentionally ship the MVP with **no custom backend**. When sync, accounts, and social arrive, **Supabase** (managed Postgres + Auth + Storage) lets us avoid building auth and stay on a free tier while pre-revenue. Chosen over a hand-rolled API for speed. See [api.md](api.md).

### Integrations (later)
Apple **HealthKit** and **Google Fit** in V2 for passive activity and richer progress.

### CI/CD
**EAS Build/Submit** for store builds plus **Expo OTA** for instant content/copy updates.

## Explicitly out of scope for now
- Any AI/LLM service (Future).
- Custom backend / server infrastructure (until V1/V2).
- Calorie-counting-grade food database (nutrition is deliberately lightweight — see [nutrition.md](../features/nutrition.md)).
