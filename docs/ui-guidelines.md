# UI Guidelines

> The interface has one job: make the next action obvious and low-effort, and make finishing feel good. Visual decisions below all serve **reduced cognitive load** and **warm, non-judgmental** tone.

## Design philosophy

**"One clear next action."** Every screen answers *what do I do right now?* Minimize choices, maximize whitespace, celebrate completion. When in doubt, remove an option.

## Color

| Role | Color | Use |
|---|---|---|
| Primary | **Ember / coral orange** | Primary actions, brand, "Start" button |
| Ground | **Charcoal / ink** | Text, surfaces in dark mode |
| Success / progress | **Soft mint / teal** | Completion, progress bars |
| Streak / reward | **Warm amber** | Streak flame, celebration glows |
| Surface | Warm off-white / near-black | Backgrounds (light/dark) |
| Muted | Warm grays | Secondary text, dividers |

**Avoid:** aggressive pure red, harsh black-and-red "gym beast" palettes, and high-contrast alarm colors for lapses. A missed day is shown in *neutral warmth*, never red/alarm.

## Typography

- **Display/headings:** rounded humanist/geometric sans (friendly, approachable).
- **Body:** clean, highly legible sans.
- **Scale:** large by default. Generous line height and spacing. One dominant element per screen.
- Numbers (timers, streak counts) get prominent, confident sizing — they're motivational.

## Spacing & layout

- Generous padding; few elements per viewport.
- Single primary CTA per screen, full-width, thumb-reachable (bottom third).
- Progressive disclosure — advanced options are hidden until requested, never on the default path.

## Core components

| Component | Notes |
|---|---|
| **Primary button** | One per screen; ember fill; large hit area |
| **Today card** | The hero: session title, duration, move count, Start |
| **Workout step** | Demo + cue + timer; auto-advances; no decisions |
| **Streak indicator** | Amber flame + count; gentle states for grace/freeze |
| **Celebration** | Full-screen micro-moment on completion (confetti/glow + copy) |
| **Choice chips** | Tappable onboarding answers; no free text |
| **Empty/return state** | "Welcome back — pick up right here," never "you missed N days" |

## Voice & microcopy

- Second person, warm, plain-spoken, short.
- **Celebrate** small wins generously: *"That's done. Day 3."*
- **Never shame** a lapse: *"Welcome back. Today's an easy one to ease in."*
- Frame nudges as invitations, not obligations: *"Got 15 minutes? Today's session is ready."*
- No jargon, no guilt, no exclamation-point drill-sergeant energy.

## Motion

- Subtle, encouraging, fast. Motion confirms progress (a step completing, a streak ticking up).
- Celebration moments may be richer but brief (~1–1.5s) — reward, not delay.

## Accessibility

- WCAG AA contrast minimum; verify ember/charcoal pairings.
- Dynamic type support; layouts reflow without breaking the single-CTA rule.
- Full screen-reader labels, especially the Start button and timers.
- Never rely on color alone (streak/forgiveness states also use icon + label).
- Respect reduced-motion settings (swap celebrations for a calm confirmation).

## Light & dark

Both supported from the start; warm-toned in both modes (warm off-white / warm near-black), never clinical pure-white or pure-black.

> Brand rationale lives in [vision.md](vision.md#brand-direction).
