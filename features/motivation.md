# Feature: Motivation

**Goal:** keep a fragile user coming back. This is the **heart of the product** — the differentiator. Everything here serves one rule: *manufacture wins, and never punish a lapse.*

**Milestone:** MVP ([../tasks/milestone-1.md](../tasks/milestone-1.md)), deepened in V1

## The core insight

Our user doesn't fail from lack of info — they fail from motivation collapse, usually triggered by a *broken streak* and the shame that follows ("what-the-hell effect": one miss → total abandonment). So the motivation system is engineered to (a) create early, frequent wins and (b) make lapses survivable and shame-free.

## Mechanics

### 1. Wins & celebration
- Every completed session triggers a **celebration moment** (glow/confetti + warm copy: *"That's done. Day 3."*).
- First workout completion is the single most important event — make it feel disproportionately good.

### 2. Streaks with forgiveness ⭐
The streak counts active days but is built to be *protected*, not *lost*:
- **Grace days** — a small weekly budget (e.g. 1–2) that absorb a missed day without breaking the streak.
- **Streak freeze** — pause the streak for known gaps (travel, illness) instead of resetting.
- **Soft return** — after a lapse, the streak resumes; copy is neutral-warm (*"Welcome back — let's pick up right here"*), **never** "you missed N days" and **never** shown in red/alarm.
- The `streak` record is the single source of truth and all updates route through the **Motivation engine** (see [../docs/architecture.md](../docs/architecture.md) and ADR-007 in [../docs/decisions.md](../docs/decisions.md)).

### 3. Gentle nudges (local notifications)
- Invitational, not nagging: *"Got 15 minutes? Today's session is ready."*
- Reference the user's stated **why** from onboarding when fitting.
- Smart-ish timing in V1 (rules-based on past activity windows). Frequency-capped; easy to dial down. Missing a nudge never produces a follow-up guilt message.

### 4. Easing back in
After a gap, the workout engine serves a **deliberately easier** session so re-entry feels effortless — removing the "I'm too far behind" excuse.

## What we deliberately avoid
- No shame, guilt, or loss-framing.
- No aggressive "NO EXCUSES" drill-sergeant tone (it repels our audience).
- No hard streak resets, no red "you broke it" states.
- No leaderboards in MVP (comparison can demotivate the fragile early user — social arrives later, opt-in).

## Tunable levers (OTA-adjustable)
Grace budget size, freeze rules, nudge timing/frequency, celebration intensity — all constants we can tune from analytics without an app-store release.

## Analytics
`streak_incremented`, `forgiveness_used`, `nudge_sent`, `app_opened_from_nudge`, return-rate cohorts (D1/D7/D30). These define whether the product is working at all.

## Success criteria
- D7 and D30 return rates are the primary product KPIs.
- Lapsed users who receive the "soft return" path come back at a measurably higher rate than a hard-reset baseline.
