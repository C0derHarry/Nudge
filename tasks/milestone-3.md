# Milestone 3 — Version 2: "Earn revenue & community"

**Theme:** now that the habit loop is proven and retained, introduce revenue, community, cloud accounts, and richer integrations — **without** harming free-tier retention or gating the core loop.

**Prerequisite:** Milestone 2 shipped with D30 retention above baseline and adaptive progression working.

**Exit criteria**
- Sustainable conversion to premium with no measurable harm to free-tier retention.
- Cross-device sync works with no data loss (guest → account migration preserves streaks).

---

## Workstreams & tasks

### 1. Cloud accounts & sync (Supabase) ([../docs/api.md](../docs/api.md))
- [ ] Anonymous → optional email/OAuth upgrade; **guest data migrates without loss** (streak preserved).
- [ ] Map local model to Postgres (`user_id` owner); local-first last-write-wins; device authoritative for active session.
- [ ] Remote-served versioned content (supersedes bundled JSON) with version consistency.
- [ ] React Query integration over repositories (signatures unchanged from MVP).

### 2. Monetization ([../docs/roadmap.md](../docs/roadmap.md))
- [ ] Premium tier definition: advanced plans, deeper coaching content, premium audio, integrations.
- [ ] In-app purchase/subscription plumbing (RevenueCat or equivalent).
- [ ] Paywall placement that targets depth/breadth only — **never the core loop** (ADR-003).
- [ ] Conversion + free-retention guardrail dashboards.

### 3. Community (opt-in)
- [ ] Challenges + leaderboards (opt-in; keep comparison away from fragile new users).
- [ ] Social/accountability groups.

### 4. Premium audio ([../features/music.md](../features/music.md))
- [ ] Evaluate ADR-009 options B/C; curated playlists/soundtracks matched to session intensity.
- [ ] Optional streaming-service integration and/or licensed in-app soundtrack.
- [ ] Explore full audio-guided (eyes-free) sessions.

### 5. Health integrations
- [ ] Apple HealthKit + Google Fit (passive activity, richer progress).
- [ ] Surface integrated metrics in Progress (opt-in).

### 6. Nutrition & progress depth
- [ ] Optional recipes + optional logging (only if V1 data shows demand without churn).
- [ ] Richer charts/analytics for users who want depth; private opt-in measurements/photos.

---

## Beyond V2 — Future (not scheduled)
- AI coach: chat, camera-based form feedback, fully adaptive plans (ADR-002 revisit).
- Human-coaching marketplace.
- Original long-form audio content.
- Corporate wellness.
