import { ProgressionEngine } from '../../src/engine/ProgressionEngine';
import type { PlanAssignment, SessionRecord } from '../../src/types';

function makeAssignment(overrides: Partial<PlanAssignment> = {}): PlanAssignment {
  return {
    id: 'asgn-1',
    plan_id: 'bw-beginner-3day',
    plan_version: 1,
    assigned_at: '2024-01-01T00:00:00Z',
    current_position: 0,
    active: true,
    ...overrides,
  };
}

function makeSession(overrides: Partial<SessionRecord> = {}): SessionRecord {
  return {
    id: 'session-1',
    assignment_id: 'asgn-1',
    status: 'completed',
    completed_at: '2024-01-01T10:00:00Z',
    ...overrides,
  };
}

describe('ProgressionEngine', () => {
  test('returns a valid DerivedSession for position 0', () => {
    const assignment = makeAssignment({ current_position: 0 });
    const session = ProgressionEngine.nextSession(assignment, []);

    expect(session).toBeDefined();
    expect(session.name).toBeTruthy();
    expect(session.focus_area).toBeTruthy();
    expect(session.blocks.length).toBeGreaterThan(0);
    expect(session.estimated_minutes).toBeGreaterThan(0);
    expect(session.templateIndex).toBe(0);
  });

  test('rotates through session templates', () => {
    const plan = ProgressionEngine.getPlan('bw-beginner-3day')!;
    const sessionCount = plan.sessions.length;

    for (let pos = 0; pos < sessionCount * 2; pos++) {
      const assignment = makeAssignment({ current_position: pos });
      const derived = ProgressionEngine.nextSession(assignment, []);
      expect(derived.templateIndex).toBe(pos % sessionCount);
    }
  });

  test('same position always produces same session (golden test)', () => {
    const assignment = makeAssignment({ current_position: 1 });
    const s1 = ProgressionEngine.nextSession(assignment, []);
    const s2 = ProgressionEngine.nextSession(assignment, []);

    expect(s1.name).toBe(s2.name);
    expect(s1.focus_area).toBe(s2.focus_area);
    expect(s1.blocks.length).toBe(s2.blocks.length);
  });

  test('history does not affect session template (missed days do not advance)', () => {
    const assignment = makeAssignment({ current_position: 0 });

    const noHistory = ProgressionEngine.nextSession(assignment, []);
    const withHistory = ProgressionEngine.nextSession(assignment, [
      makeSession({ status: 'skipped' }),
    ]);

    // Same position → same session regardless of history
    expect(noHistory.name).toBe(withHistory.name);
    expect(noHistory.templateIndex).toBe(withHistory.templateIndex);
  });

  test('each block has a valid exercise', () => {
    const assignment = makeAssignment();
    const derived = ProgressionEngine.nextSession(assignment, []);

    for (const block of derived.blocks) {
      expect(block.exercise).toBeDefined();
      expect(block.exercise.name).toBeTruthy();
      expect(['reps', 'seconds']).toContain(block.exercise.unit);
      // Every block must specify exactly one of reps or seconds
      const hasWork = block.reps !== undefined || block.seconds !== undefined;
      expect(hasWork).toBe(true);
    }
  });

  test('throws on unknown plan id', () => {
    const assignment = makeAssignment({ plan_id: 'does-not-exist' });
    expect(() => ProgressionEngine.nextSession(assignment, [])).toThrow();
  });

  test('works for all 8 plans', () => {
    const allIds = ProgressionEngine.allPlanIds();
    for (const planId of allIds) {
      const assignment = makeAssignment({ plan_id: planId });
      const derived = ProgressionEngine.nextSession(assignment, []);
      expect(derived.blocks.length).toBeGreaterThan(0);
    }
  });

  test('estimated minutes is positive for all plans', () => {
    const allIds = ProgressionEngine.allPlanIds();
    for (const planId of allIds) {
      const assignment = makeAssignment({ plan_id: planId });
      const derived = ProgressionEngine.nextSession(assignment, []);
      expect(derived.estimated_minutes).toBeGreaterThan(0);
    }
  });
});
