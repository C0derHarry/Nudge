# Feature: Music & Audio

**Goal:** use sound to lower the activation barrier and raise session energy — a cheap, powerful motivation lever for a fragile user.

**Milestone:** V1 ([../tasks/milestone-2.md](../tasks/milestone-2.md)); premium audio in V2. Tracked as ADR-009 (Proposed) in [../docs/decisions.md](../docs/decisions.md).

## Why audio matters here

For our audience, the hardest moment is *starting*. A familiar ritual of sound — a hype intro, the right music, a coaching voice counting you in — creates momentum and turns "I should work out" into "I'm already going." Audio also paces effort during the session and makes finishing feel like a moment.

## Scope by phase

### V1 — core audio experience
- **Session intro cue.** A short, energizing audio moment when a workout starts (ties to the "ease into it" ritual).
- **Audio coaching cues.** Spoken prompts driven by the workout player: start/rest/next-move, encouragement, countdowns — so the user can keep their eyes off the screen and just move.
- **Bring-your-own music.** Let the user play their own music alongside the app:
  - Respect/duck the user's existing music for spoken cues (audio focus / ducking on iOS & Android).
  - Optional deep link to their music app of choice.
- **Tempo/intensity tagging (light).** Sessions carry an intended energy level so future curated audio can match.

### V2 — premium & integrated
- **Curated workout playlists / soundtracks** (licensed or service-integrated) matched to session intensity — a premium perk.
- Deeper **streaming-service integration** (e.g. play a matched playlist in-app).
- Optional **full audio-guided sessions** (eyes-free workouts) — overlaps with the Future "audio-guided sessions" idea in [../docs/roadmap.md](../docs/roadmap.md).

## Open decision (pre-V1)

Choose the music approach before building V1 (recorded in ADR-009):
- **A — BYO music + our voice cues only** (lowest cost/licensing; ship first).
- **B — Streaming-service integration** (Spotify/Apple Music) for matched playlists.
- **C — Licensed in-app soundtrack** (best control, highest cost/licensing).

Recommendation: ship **A** in V1, evaluate **B/C** for V2 premium based on demand.

## Technical notes

- Audio cues sequenced by the workout player (see [workout-engine.md](workout-engine.md)); cue scripts are content (versioned), not code.
- Proper audio-session/ducking config on both platforms so cues never fight the user's music harshly.
- All cue audio bundled for **offline** playback (consistent with local-first, [../docs/architecture.md](../docs/architecture.md)).
- Respect device silent/Do-Not-Disturb and a per-user "voice cues on/off" + "music ducking" setting.

## Accessibility & comfort

- Every audio cue has a visual equivalent — audio is enhancement, never the only channel.
- User-controllable: voice cues, intro sound, and ducking can each be turned off.
- Respect reduced-motion/quiet preferences.

## Success criteria

- Sessions started with the audio ritual show higher completion rates than silent sessions.
- Voice-cue users report (and behaviorally show) lower mid-session drop-off.
