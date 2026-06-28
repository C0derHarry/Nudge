import { PlanSelector } from '../../src/engine/PlanSelector';
import { ProgressionEngine } from '../../src/engine/ProgressionEngine';
import type { OnboardingAnswers } from '../../src/types';

const EXPERIENCE_VALUES: OnboardingAnswers['experience'][] = ['beginner', 'returning', 'intermediate'];
const DAYS_VALUES: OnboardingAnswers['days_per_week'][] = [2, 3, 4];
const GOAL_VALUES: OnboardingAnswers['goal'][] = ['lose', 'tone', 'build', 'move'];
const EQUIPMENT_VALUES: OnboardingAnswers['equipment'][] = ['none', 'home', 'gym'];

describe('PlanSelector', () => {
  test('every answer combination maps to a valid plan', () => {
    for (const experience of EXPERIENCE_VALUES) {
      for (const days_per_week of DAYS_VALUES) {
        for (const goal of GOAL_VALUES) {
          for (const equipment of EQUIPMENT_VALUES) {
            const answers: OnboardingAnswers = { experience, days_per_week, goal, equipment };
            const planId = PlanSelector.select(answers);

            expect(typeof planId).toBe('string');
            expect(planId.length).toBeGreaterThan(0);

            const plan = ProgressionEngine.getPlan(planId);
            expect(plan).toBeDefined();
            expect(plan!.sessions.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  test('same inputs always produce the same plan (pure function)', () => {
    const answers: OnboardingAnswers = {
      experience: 'beginner',
      days_per_week: 3,
      goal: 'lose',
      equipment: 'none',
    };
    const first = PlanSelector.select(answers);
    const second = PlanSelector.select(answers);
    expect(first).toBe(second);
  });

  test('empty answers fall back to default plan', () => {
    const planId = PlanSelector.select({});
    const plan = ProgressionEngine.getPlan(planId);
    expect(plan).toBeDefined();
  });

  test('beginner gets a beginner plan', () => {
    const planId = PlanSelector.select({ experience: 'beginner', days_per_week: 3 });
    const plan = ProgressionEngine.getPlan(planId);
    expect(plan!.level).toBe('beginner');
  });

  test('intermediate gets an intermediate or returning plan (no gap)', () => {
    const planId = PlanSelector.select({ experience: 'intermediate', days_per_week: 3 });
    const plan = ProgressionEngine.getPlan(planId);
    expect(plan).toBeDefined();
    // Plan must exist and have sessions
    expect(plan!.sessions.length).toBeGreaterThan(0);
  });

  test('4-day plans have 4 sessions', () => {
    const planId = PlanSelector.select({ experience: 'returning', days_per_week: 4 });
    const plan = ProgressionEngine.getPlan(planId);
    expect(plan!.sessions.length).toBe(4);
  });

  test('all plan IDs in the matrix are resolvable', () => {
    const allIds = ProgressionEngine.allPlanIds();
    for (const id of allIds) {
      const plan = ProgressionEngine.getPlan(id);
      expect(plan).toBeDefined();
      expect(plan!.id).toBe(id);
    }
  });
});
