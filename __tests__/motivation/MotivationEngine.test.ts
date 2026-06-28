import { MotivationEngine } from '../../src/engine/MotivationEngine';
import type { Streak } from '../../src/types';

function makeStreak(overrides: Partial<Streak> = {}): Streak {
  return {
    id: 'streak-1',
    current_count: 0,
    longest_count: 0,
    last_active_date: '',
    grace_remaining: 1,
    ...overrides,
  };
}

describe('MotivationEngine', () => {
  describe('onSessionCompleted', () => {
    test('first ever session sets streak to 1', () => {
      const streak = makeStreak({ current_count: 0, last_active_date: '' });
      const { streak: updated } = MotivationEngine.onSessionCompleted(streak, '2024-01-01', true);

      expect(updated.current_count).toBe(1);
      expect(updated.last_active_date).toBe('2024-01-01');
    });

    test('consecutive days increment streak', () => {
      const streak = makeStreak({ current_count: 3, last_active_date: '2024-01-05' });
      const { streak: updated } = MotivationEngine.onSessionCompleted(streak, '2024-01-06', false);

      expect(updated.current_count).toBe(4);
      expect(updated.longest_count).toBe(4);
    });

    test('same day session does not increment streak', () => {
      const streak = makeStreak({ current_count: 3, last_active_date: '2024-01-05' });
      const { streak: updated } = MotivationEngine.onSessionCompleted(streak, '2024-01-05', false);

      expect(updated.current_count).toBe(3);
    });

    test('one missed day uses grace day and increments', () => {
      const streak = makeStreak({
        current_count: 5,
        last_active_date: '2024-01-03',
        grace_remaining: 1,
      });
      const { streak: updated } = MotivationEngine.onSessionCompleted(streak, '2024-01-05', false);

      expect(updated.current_count).toBe(6);
      expect(updated.grace_remaining).toBe(0);
    });

    test('one missed day with no grace resets to 1', () => {
      const streak = makeStreak({
        current_count: 5,
        last_active_date: '2024-01-03',
        grace_remaining: 0,
      });
      const { streak: updated } = MotivationEngine.onSessionCompleted(streak, '2024-01-05', false);

      expect(updated.current_count).toBe(1);
    });

    test('lapse of 3+ days resets streak to 1, not 0', () => {
      const streak = makeStreak({
        current_count: 10,
        last_active_date: '2024-01-01',
        grace_remaining: 1,
      });
      const { streak: updated } = MotivationEngine.onSessionCompleted(streak, '2024-01-10', false);

      expect(updated.current_count).toBe(1);
      // longest is preserved
      expect(updated.longest_count).toBe(10);
    });

    test('longest streak is always preserved', () => {
      const streak = makeStreak({ current_count: 1, longest_count: 20, last_active_date: '2024-01-01' });
      const { streak: updated } = MotivationEngine.onSessionCompleted(streak, '2024-01-20', false);

      expect(updated.longest_count).toBe(20);
    });

    test('returns a celebration config', () => {
      const streak = makeStreak({ current_count: 0, last_active_date: '' });
      const { celebration } = MotivationEngine.onSessionCompleted(streak, '2024-01-01', true);

      expect(celebration.title).toBeTruthy();
      expect(celebration.subtitle).toBeTruthy();
      expect(typeof celebration.streakCount).toBe('number');
      expect(celebration.isFirstSession).toBe(true);
    });

    test('milestone celebration triggers at day 1', () => {
      const streak = makeStreak({ current_count: 0, last_active_date: '' });
      const { celebration } = MotivationEngine.onSessionCompleted(streak, '2024-01-01', true);
      expect(celebration.isMilestone).toBe(true);
    });

    test('day 7 milestone is recognized', () => {
      const streak = makeStreak({ current_count: 6, last_active_date: '2024-01-06' });
      const { celebration } = MotivationEngine.onSessionCompleted(streak, '2024-01-07', false);
      expect(celebration.isMilestone).toBe(true);
      expect(celebration.streakCount).toBe(7);
    });

    test('returns a next nudge config', () => {
      const streak = makeStreak({ current_count: 1, last_active_date: '2024-01-01' });
      const { nextNudge } = MotivationEngine.onSessionCompleted(streak, '2024-01-02', false);
      expect(nextNudge.scheduledFor).toBeInstanceOf(Date);
      expect(nextNudge.body).toBeTruthy();
    });
  });

  describe('applyForgiveness', () => {
    test('no change if last active was yesterday', () => {
      const streak = makeStreak({ current_count: 5, last_active_date: '2024-01-04' });
      const result = MotivationEngine.applyForgiveness(streak, '2024-01-05');
      expect(result.current_count).toBe(5);
    });

    test('no change if last active was today', () => {
      const streak = makeStreak({ current_count: 5, last_active_date: '2024-01-05' });
      const result = MotivationEngine.applyForgiveness(streak, '2024-01-05');
      expect(result.current_count).toBe(5);
    });

    test('grace covers a missed day without resetting streak', () => {
      const streak = makeStreak({
        current_count: 5,
        last_active_date: '2024-01-03',
        grace_remaining: 1,
      });
      const result = MotivationEngine.applyForgiveness(streak, '2024-01-05');
      // Grace used but streak preserved
      expect(result.current_count).toBe(5);
      expect(result.grace_remaining).toBe(0);
    });

    test('3+ day gap resets streak to 0 (ready to increment on next completion)', () => {
      const streak = makeStreak({ current_count: 10, last_active_date: '2024-01-01', grace_remaining: 1 });
      const result = MotivationEngine.applyForgiveness(streak, '2024-01-10');
      expect(result.current_count).toBe(0);
      // Grace budget resets for fresh start
      expect(result.grace_remaining).toBe(1);
    });

    test('streak freeze prevents reset', () => {
      const streak = makeStreak({
        current_count: 10,
        last_active_date: '2024-01-01',
        freeze_active_until: '2024-01-15',
      });
      const result = MotivationEngine.applyForgiveness(streak, '2024-01-10');
      expect(result.current_count).toBe(10);
    });
  });

  describe('isComebackSession', () => {
    test('returns false when no last active date', () => {
      const streak = makeStreak({ last_active_date: '' });
      expect(MotivationEngine.isComebackSession(streak, '2024-01-05')).toBe(false);
    });

    test('returns false when active yesterday', () => {
      const streak = makeStreak({ last_active_date: '2024-01-04' });
      expect(MotivationEngine.isComebackSession(streak, '2024-01-05')).toBe(false);
    });

    test('returns true after a gap of 2+ days', () => {
      const streak = makeStreak({ last_active_date: '2024-01-01' });
      expect(MotivationEngine.isComebackSession(streak, '2024-01-05')).toBe(true);
    });
  });
});
