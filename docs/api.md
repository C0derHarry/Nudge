# API & Interfaces

> The **MVP has no network API** — it is fully local-first and offline. "API" in this phase means the **internal repository and engine interfaces** the app codes against. A remote backend (Supabase) is introduced in V1/V2; its surface is sketched here so today's local interfaces are forward-compatible.

## MVP: internal interfaces (no network)

The UI never touches storage directly. It goes through repositories and engines with stable signatures, so swapping local SQLite for a synced backend later is non-breaking.

### Repositories (data layer)
```
ProfileRepository
  get(): Profile | null
  save(answers): Profile

AssignmentRepository
  getActive(): PlanAssignment | null
  create(planId, version): PlanAssignment
  advance(assignmentId): void        // move progression cursor

SessionRepository
  next(assignment): Session          // derived, not stored until started
  start(sessionId): void
  complete(sessionId, logs): void
  history(limit): Session[]

StreakRepository
  get(): Streak
  registerActivity(date): Streak     // routed through Motivation engine
```

### Engines (domain layer — pure functions)
```
PlanSelector.select(answers): PlanAssignmentDraft
ProgressionEngine.nextSession(assignment, history): Session
MotivationEngine.onSessionCompleted(streak, today): { streak, celebration, nextNudge }
MotivationEngine.applyForgiveness(streak, today): Streak   // grace/freeze
NutritionEngine.dailyTargets(profile): NutritionTarget     // V1, deterministic
```

### Local services
```
NotificationService.schedule(nudge): void
NotificationService.cancel(id): void
AnalyticsService.track(event, props): void   // queues offline, flushes later
```

## Analytics events (MVP)

Retention is the thesis, so the funnel is instrumented first:

| Event | When |
|---|---|
| `onboarding_started` / `onboarding_step_completed` / `onboarding_finished` | first-run flow |
| `plan_assigned` | plan selected for user |
| `first_session_started` / `first_session_completed` | activation |
| `session_completed` | every workout |
| `streak_incremented` / `forgiveness_used` | motivation system |
| `nudge_sent` / `app_opened_from_nudge` | re-engagement |

## V1/V2: remote API (Supabase)

Introduced only when accounts/sync/social arrive. Built on Supabase (Postgres + Auth + Storage) to avoid hand-rolling auth.

### Auth
- Anonymous → optional upgrade to email/OAuth. Guest data migrates on sign-up (no progress loss — preserving the streak is a retention safeguard).

### Resources (REST/RPC via Supabase)
| Resource | Methods | Notes |
|---|---|---|
| `profile` | GET, PATCH | owned by `user_id` |
| `assignments` | GET, POST, PATCH | progression cursor |
| `sessions` | GET, POST, PATCH | history + logs |
| `streak` | GET, PATCH | server validates forgiveness rules |
| `plans` / `exercises` | GET | remotely served content (supersedes bundled JSON) |
| `buddies` (V1) | GET, POST | accountability links |
| `challenges` / `leaderboards` (V2) | GET, POST | community |

### Sync contract
- **Local-first, last-write-wins** on simple records; device store is authoritative for the *active* session.
- Content endpoints version responses so OTA + server content stay consistent with [database.md](database.md) versioning.

## Design rule

Every MVP interface is shaped so its method signatures survive the transition from local to remote — the UI and engines should not change when the data source gains a network.
