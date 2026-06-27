# Roadmap

The roadmap is sequenced around a single goal: **get a fragile user to show up tomorrow.** Early phases optimize purely for retention; revenue is deliberately deferred.

## Guiding decisions

- **Free now, monetize in V2.** The MVP and V1 carry no paywall. We earn the right to charge by first proving we can keep people coming back.
- **No AI in the MVP.** All adaptation is handled by a deterministic, inspectable **rules engine**. AI is an explicit *Future* item, not a near-term dependency.
- **Retention is the only MVP metric that matters.** Day-1 / Day-7 / Day-30 return rates and "first workout completed" are the north stars.

## MVP — "Show up and finish" (→ [milestone-1.md](../tasks/milestone-1.md))

Free. No AI. Motivation + zero-decision.

- Lightweight onboarding that **assigns** a plan (no plan-picking)
- **Today** screen: one prescribed session, one tap to start
- Guided **workout player**: step-by-step moves, demos, rest timers, encouragement — zero in-session decisions
- "Mark complete" → instant **win/celebration**
- **Streak with forgiveness** (grace days / streak freeze) — never a hard reset
- Basic progress / consistency view
- Gentle **local reminders/notifications**
- **Bodyweight / minimal-equipment** plans (removes the equipment excuse); works **offline**

**Exit criteria:** a guest user can go from first open to a completed first workout in under 3 minutes, fully offline, and is nudged back for session two.

## Version 1 — "Keep it adapting" (→ [milestone-2.md](../tasks/milestone-2.md))

- **Rules-based adaptive difficulty** (auto-progression from completion + simple feedback)
- **Nutrition-lite**: deterministic daily targets + a few easy meal suggestions (no calorie-counting grind) — see [nutrition.md](../features/nutrition.md)
- Schedule customization; swap-an-exercise
- Expanded plan library (home / gym / goals)
- Optional **accountability buddy** / share streak
- Smarter reminder timing & habit stacking (rules-based)
- **Music & audio** session integration — see [music.md](../features/music.md)

**Exit criteria:** D30 retention materially above MVP baseline; users progress through difficulty without manual configuration.

## Version 2 — "Earn revenue & community" (→ [milestone-3.md](../tasks/milestone-3.md))

- **Monetization**: premium tier (advanced plans, deeper coaching content, premium audio)
- Community challenges & leaderboards
- Wearable / **Apple Health & Google Fit** integrations
- Deeper (still optional) nutrition: recipes, optional logging
- Richer analytics for the user
- Cloud accounts & cross-device sync (Supabase)

**Exit criteria:** sustainable conversion to premium without harming free-tier retention.

## Future ideas

- **AI coach** — chat, camera-based form feedback, fully adaptive plans (explicitly deferred)
- Human-coaching marketplace
- Long-form audio-guided sessions & original content
- Corporate wellness / social groups

## Monetization philosophy

We will not gate the core loop (assign → do → finish → return) behind payment. Monetization in V2 targets *depth and breadth* (advanced programs, community, premium audio, integrations) for users who have already built the habit — never the on-ramp the fragile starter needs.
