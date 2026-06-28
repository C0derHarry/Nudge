import type { OnboardingAnswers } from '../types';

const DEFAULT_PLAN_ID = 'bw-beginner-3day';

type SelectionKey = string;

// Matrix: `${experience}-${days_per_week}` → plan id
// Equipment and goal are used only for goal-aligned descriptions in V1+;
// all MVP plans are bodyweight so equipment doesn't change the id.
const SELECTION_MATRIX: Record<SelectionKey, string> = {
  'beginner-2': 'bw-beginner-2day',
  'beginner-3': 'bw-beginner-3day',
  'beginner-4': 'bw-beginner-4day',
  'returning-2': 'bw-returning-2day',
  'returning-3': 'bw-returning-3day',
  'returning-4': 'bw-returning-4day',
  'intermediate-2': 'bw-returning-2day',  // no 2-day intermediate; use returning
  'intermediate-3': 'bw-intermediate-3day',
  'intermediate-4': 'bw-intermediate-4day',
};

export const PlanSelector = {
  /**
   * Deterministic mapping from onboarding answers → plan id.
   * Every combination resolves to a valid plan; falls back to DEFAULT_PLAN_ID.
   */
  select(answers: OnboardingAnswers): string {
    const experience = answers.experience ?? 'beginner';
    const days = answers.days_per_week ?? 3;

    const key: SelectionKey = `${experience}-${days}`;
    return SELECTION_MATRIX[key] ?? DEFAULT_PLAN_ID;
  },

  defaultPlanId: DEFAULT_PLAN_ID,
};
