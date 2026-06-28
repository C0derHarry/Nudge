import type { Streak, CelebrationConfig, MotivationResult } from '../types';

// Tunable constants — adjust via OTA without a store release
const GRACE_BUDGET_PER_WEEK = 1;
const GRACE_DAY_THRESHOLD = 2; // gap in days where grace applies

const CELEBRATION_MESSAGES: Array<{ title: string; subtitle: string; threshold?: number }> = [
  { title: "That's done.", subtitle: 'Day 1 is the hardest. You did it.', threshold: 1 },
  { title: "Two down.", subtitle: "You're building something real.", threshold: 2 },
  { title: "Three sessions in.", subtitle: "This is how habits start.", threshold: 3 },
  { title: "One week strong.", subtitle: "Seven days. That's not nothing.", threshold: 7 },
  { title: "Ten sessions.", subtitle: "Double digits. You should be proud.", threshold: 10 },
  { title: "One month.", subtitle: "30 days of showing up. Remarkable.", threshold: 30 },
];

const RETURN_MESSAGES = [
  "Welcome back. Today's an easy one to ease in.",
  'Welcome back — pick up right here.',
  "Good to see you. Let's go.",
];

export const MotivationEngine = {
  /**
   * Called when a session is completed.
   * Routes all streak logic through here to enforce "never punish a lapse" centrally.
   */
  onSessionCompleted(streak: Streak, today: string, isFirstEver: boolean): MotivationResult {
    const updated = computeStreak(streak, today);
    const celebration = buildCelebration(updated.current_count, isFirstEver);
    const nextNudge = scheduleNextNudge(today);

    return { streak: updated, celebration, nextNudge };
  },

  /**
   * Apply forgiveness rules when checking a streak on app open.
   * Called whenever the user opens the app, not just after a session.
   */
  applyForgiveness(streak: Streak, today: string): Streak {
    if (!streak.last_active_date) return streak;

    const daysSince = daysBetween(streak.last_active_date, today);

    // Still on streak (same or next day) — no change needed
    if (daysSince <= 1) return streak;

    // Freeze is active — streak is protected
    if (streak.freeze_active_until && today <= streak.freeze_active_until) {
      return streak;
    }

    // Grace day — quietly protect the streak, just reduce the budget
    if (daysSince === GRACE_DAY_THRESHOLD && streak.grace_remaining > 0) {
      return { ...streak, grace_remaining: streak.grace_remaining - 1 };
    }

    // More than GRACE_DAY_THRESHOLD days, or no grace left — soft reset
    // We never shame: count goes to 0, ready to increment on next completion.
    // Longest is preserved.
    if (daysSince > GRACE_DAY_THRESHOLD) {
      return {
        ...streak,
        current_count: 0,
        grace_remaining: GRACE_BUDGET_PER_WEEK, // reset budget for fresh start
      };
    }

    return streak;
  },

  getReturnMessage(): string {
    return RETURN_MESSAGES[Math.floor(Math.random() * RETURN_MESSAGES.length)];
  },

  isComebackSession(streak: Streak, today: string): boolean {
    if (!streak.last_active_date) return false;
    return daysBetween(streak.last_active_date, today) >= GRACE_DAY_THRESHOLD;
  },
};

function computeStreak(streak: Streak, today: string): Streak {
  const daysSince = streak.last_active_date ? daysBetween(streak.last_active_date, today) : null;

  // Snapshot the longest before any reset, so a broken streak still records the peak
  const peakBeforeReset = Math.max(streak.current_count, streak.longest_count);

  let newCount = streak.current_count;
  let graceRemaining = streak.grace_remaining;

  if (daysSince === null || daysSince > GRACE_DAY_THRESHOLD) {
    // First ever session or lapsed beyond grace — start at 1
    newCount = 1;
    graceRemaining = GRACE_BUDGET_PER_WEEK;
  } else if (daysSince === 0) {
    // Same day (e.g., two sessions in one day) — no increment
    newCount = streak.current_count;
  } else if (daysSince === 1) {
    // Next day — perfect increment
    newCount = streak.current_count + 1;
  } else if (daysSince === GRACE_DAY_THRESHOLD && graceRemaining > 0) {
    // One missed day but grace covers it
    newCount = streak.current_count + 1;
    graceRemaining = graceRemaining - 1;
  } else {
    // Lapsed with no grace — soft reset
    newCount = 1;
    graceRemaining = GRACE_BUDGET_PER_WEEK;
  }

  const longestCount = Math.max(newCount, peakBeforeReset);

  return {
    ...streak,
    current_count: newCount,
    longest_count: longestCount,
    last_active_date: today,
    grace_remaining: graceRemaining,
  };
}

function buildCelebration(
  currentCount: number,
  isFirstEver: boolean
): CelebrationConfig {
  // Find the most specific milestone message
  const milestoneMsg = [...CELEBRATION_MESSAGES]
    .reverse()
    .find((m) => m.threshold !== undefined && currentCount >= m.threshold);

  const isExactMilestone = milestoneMsg?.threshold === currentCount;

  const title = isExactMilestone
    ? milestoneMsg!.title
    : `That's done.`;

  const subtitle = isExactMilestone
    ? milestoneMsg!.subtitle
    : `Day ${currentCount}.`;

  return {
    title,
    subtitle,
    streakCount: currentCount,
    isFirstSession: isFirstEver,
    isMilestone: isExactMilestone,
  };
}

function scheduleNextNudge(today: string): MotivationResult['nextNudge'] {
  const date = new Date(today);
  date.setDate(date.getDate() + 1);
  date.setHours(9, 0, 0, 0); // Default: 9 AM next day

  return {
    scheduledFor: date,
    title: 'Nudge',
    body: "Got 15 minutes? Today's session is ready.",
  };
}

function daysBetween(dateA: string, dateB: string): number {
  const a = new Date(dateA).setHours(0, 0, 0, 0);
  const b = new Date(dateB).setHours(0, 0, 0, 0);
  return Math.round(Math.abs(b - a) / (1000 * 60 * 60 * 24));
}
