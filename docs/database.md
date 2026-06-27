# Data Model

> Local-first schema for the MVP. Lives on-device in **SQLite** (history, logs, structured records); fast/transient state lives in **MMKV**; plan & exercise *content* ships as **versioned JSON** and is treated as read-only reference data. Field types are indicative, not final DDL.

## Storage split

| Store | Holds |
|---|---|
| SQLite | profile, plan_assignment, sessions, session_logs, set_logs, streak, nutrition_target |
| MMKV | active session pointer, feature flags, last-seen timestamps, settings cache |
| Bundled JSON | `plans`, `exercises` (versioned reference content) |

## Reference content (versioned JSON, read-only)

### `exercises`
| field | type | notes |
|---|---|---|
| id | string | stable slug, e.g. `bodyweight-squat` |
| name | string | display name |
| equipment | enum | `none` \| `dumbbell` \| `band` \| `gym` |
| muscle_groups | string[] | tags |
| demo_asset | string | bundled clip/image ref |
| cues | string[] | short coaching cues |
| default_tempo / unit | string | reps or seconds |

### `plans`
| field | type | notes |
|---|---|---|
| id | string | e.g. `home-starter-3day` |
| goal | enum | `lose` \| `tone` \| `build` \| `move` |
| level | enum | `beginner` \| `returning` \| `intermediate` |
| days_per_week | int | |
| equipment | enum | matches exercise equipment |
| session_minutes | int | target duration |
| blocks | json | ordered sets of exercise refs + reps/time/rest |
| version | int | for OTA content updates |

## User data (SQLite)

### `profile` (single row for MVP guest)
| field | type | notes |
|---|---|---|
| id | uuid | local guest id |
| goal, level, days_per_week, equipment, session_minutes | — | from onboarding |
| why | string | motivation reason, surfaced later |
| created_at | datetime | |

### `plan_assignment`
| field | type | notes |
|---|---|---|
| id | uuid | |
| plan_id | string | FK → `plans.id` (content) |
| plan_version | int | snapshot of content version |
| assigned_at | datetime | |
| current_position | int | progression cursor |
| active | bool | one active assignment |

### `sessions`
| field | type | notes |
|---|---|---|
| id | uuid | |
| assignment_id | uuid | FK |
| scheduled_for | date | nullable |
| status | enum | `planned` \| `in_progress` \| `completed` \| `skipped` |
| started_at / completed_at | datetime | |
| duration_seconds | int | |

### `session_logs` / `set_logs`
| field | type | notes |
|---|---|---|
| id | uuid | |
| session_id | uuid | FK |
| exercise_id | string | FK → content |
| set_index | int | |
| reps / seconds | int | actual performed |
| weight | number | nullable (bodyweight MVP) |
| rpe_or_feedback | enum | `easy` \| `ok` \| `hard` — feeds progression |

### `streak`
| field | type | notes |
|---|---|---|
| id | uuid | |
| current_count | int | consecutive active days/sessions |
| longest_count | int | |
| last_active_date | date | |
| grace_remaining | int | forgiveness budget (e.g. 1–2/week) |
| freeze_active_until | date | streak-freeze window |

> The `streak` table is the **single source of truth for the "never punish a lapse" rule.** All updates flow through the Motivation engine — see [../features/motivation.md](../features/motivation.md).

### `nutrition_target` (V1)
| field | type | notes |
|---|---|---|
| id | uuid | |
| daily_calories | int | deterministic estimate |
| protein_g / carbs_g / fat_g | int | simple split |
| generated_at | datetime | |

## Relationships

```
profile 1──1 plan_assignment ─*──< sessions ─*──< session_logs ─*──< set_logs
plan_assignment ──refs──> plans (content)
session_logs ──refs──> exercises (content)
profile 1──1 streak
profile 1──* nutrition_target (V1)
```

## Migration & versioning

- SQLite schema migrations are versioned and forward-only.
- Content (`plans`/`exercises`) carries its own `version`; `plan_assignment` snapshots the version so a content update via OTA never silently changes a user's in-flight program.

## Cloud (V2, Supabase)

When sync arrives, the same logical model maps to Postgres with a `user_id` owner column and **local-first, last-write-wins** reconciliation. The on-device store remains authoritative for the *active* session. See [api.md](api.md).
