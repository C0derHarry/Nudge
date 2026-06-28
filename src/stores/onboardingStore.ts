import { create } from 'zustand';
import { Store } from '../data/mmkv/store';
import type { OnboardingAnswers } from '../types';

interface OnboardingState {
  answers: OnboardingAnswers;
  currentStep: number;
  setAnswer: <K extends keyof OnboardingAnswers>(key: K, value: OnboardingAnswers[K]) => void;
  setStep: (step: number) => void;
  reset: () => void;
  hydrate: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  answers: {},
  currentStep: 0,

  setAnswer(key, value) {
    const next = { ...get().answers, [key]: value };
    set({ answers: next });
    Store.setOnboardingAnswers(JSON.stringify(next));
  },

  setStep(step) {
    set({ currentStep: step });
  },

  reset() {
    set({ answers: {}, currentStep: 0 });
    Store.clearOnboardingAnswers();
  },

  hydrate() {
    const saved = Store.getOnboardingAnswers();
    if (saved) {
      try {
        const answers = JSON.parse(saved) as OnboardingAnswers;
        set({ answers });
      } catch {
        // Corrupted data — start fresh
      }
    }
  },
}));
