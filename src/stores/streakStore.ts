import { create } from 'zustand';
import type { Streak } from '../types';
import { StreakRepository } from '../data/repositories/StreakRepository';
import { MotivationEngine } from '../engine/MotivationEngine';

interface StreakState {
  streak: Streak | null;
  isComeback: boolean;

  load: () => void;
  applyForgiveness: () => void;
  recordActivity: (
    today: string,
    isFirstEver: boolean
  ) => ReturnType<typeof MotivationEngine.onSessionCompleted>;
}

export const useStreakStore = create<StreakState>((set, get) => ({
  streak: null,
  isComeback: false,

  load() {
    const streak = StreakRepository.get();
    const today = new Date().toISOString().split('T')[0];
    const isComeback = MotivationEngine.isComebackSession(streak, today);
    set({ streak, isComeback });
  },

  applyForgiveness() {
    const { streak } = get();
    if (!streak) return;
    const today = new Date().toISOString().split('T')[0];
    const updated = MotivationEngine.applyForgiveness(streak, today);
    if (updated !== streak) {
      StreakRepository.save(updated);
      set({ streak: updated });
    }
  },

  recordActivity(today, isFirstEver) {
    const { streak } = get();
    if (!streak) throw new Error('Streak not loaded');

    const result = MotivationEngine.onSessionCompleted(streak, today, isFirstEver);
    StreakRepository.save(result.streak);
    set({ streak: result.streak, isComeback: false });
    return result;
  },
}));
