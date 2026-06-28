import type { PlanAssignment, SessionRecord, DerivedSession, ActiveBlock, Plan } from '../types';
import exercisesData from '../data/content/exercises.json';
import plansData from '../data/content/plans.json';

const exerciseMap = new Map(
  (exercisesData as { exercises: { id: string }[] }).exercises.map((e) => [e.id, e])
);

const planMap = new Map(
  (plansData as { plans: Plan[] }).plans.map((p) => [p.id, p])
);

export const ProgressionEngine = {
  /**
   * Derives the next session for the user from their assignment and history.
   *
   * Uses current_position to pick the session template from the plan's rotation.
   * A missed day does NOT advance the position — the same session is served until completed.
   * Returns a fully-specified DerivedSession ready for the player.
   */
  nextSession(assignment: PlanAssignment, _history: SessionRecord[]): DerivedSession {
    const plan = planMap.get(assignment.plan_id);

    if (!plan) {
      throw new Error(`Plan not found: ${assignment.plan_id}`);
    }

    const sessionCount = plan.sessions.length;
    const templateIndex = assignment.current_position % sessionCount;
    const template = plan.sessions[templateIndex];

    const blocks: ActiveBlock[] = template.blocks.map((block) => {
      const exercise = exerciseMap.get(block.exerciseId);
      if (!exercise) {
        throw new Error(`Exercise not found: ${block.exerciseId}`);
      }
      return {
        exerciseId: block.exerciseId,
        exercise: exercise as ActiveBlock['exercise'],
        sets: block.sets,
        reps: block.reps,
        seconds: block.seconds,
        rest: block.rest,
      };
    });

    const estimatedMinutes = estimateMinutes(blocks);

    return {
      templateIndex,
      name: template.name,
      focus_area: template.focus_area,
      blocks,
      estimated_minutes: estimatedMinutes,
    };
  },

  /**
   * Returns the plan for an assignment, or null if not found.
   */
  getPlan(planId: string): Plan | undefined {
    return planMap.get(planId);
  },

  /**
   * Returns all available plan ids.
   */
  allPlanIds(): string[] {
    return Array.from(planMap.keys());
  },
};

function estimateMinutes(blocks: ActiveBlock[]): number {
  let totalSeconds = 0;

  for (const block of blocks) {
    for (let s = 0; s < block.sets; s++) {
      // Work time
      if (block.seconds) {
        totalSeconds += block.seconds;
      } else if (block.reps) {
        // ~3 seconds per rep
        totalSeconds += block.reps * 3;
      }
      // Rest (skip rest after last set)
      if (s < block.sets - 1) {
        totalSeconds += block.rest;
      }
    }
    // Transition between exercises
    totalSeconds += 15;
  }

  return Math.ceil(totalSeconds / 60);
}
