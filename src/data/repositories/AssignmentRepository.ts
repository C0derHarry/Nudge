import * as Crypto from 'expo-crypto';
import { getDatabase } from '../db/database';
import type { PlanAssignment } from '../../types';

type AssignmentRow = {
  id: string;
  plan_id: string;
  plan_version: number;
  assigned_at: string;
  current_position: number;
  active: number;
};

function rowToAssignment(row: AssignmentRow): PlanAssignment {
  return {
    id: row.id,
    plan_id: row.plan_id,
    plan_version: row.plan_version,
    assigned_at: row.assigned_at,
    current_position: row.current_position,
    active: row.active === 1,
  };
}

export const AssignmentRepository = {
  getActive(): PlanAssignment | null {
    const db = getDatabase();
    const row = db.getFirstSync<AssignmentRow>(
      'SELECT * FROM plan_assignment WHERE active = 1 LIMIT 1;'
    );
    return row ? rowToAssignment(row) : null;
  },

  create(planId: string, planVersion: number): PlanAssignment {
    const db = getDatabase();
    const now = new Date().toISOString();

    // Deactivate any existing active assignment
    db.runSync('UPDATE plan_assignment SET active = 0 WHERE active = 1;');

    const id = Crypto.randomUUID();
    db.runSync(
      `INSERT INTO plan_assignment (id, plan_id, plan_version, assigned_at, current_position, active)
       VALUES (?, ?, ?, ?, 0, 1);`,
      [id, planId, planVersion, now]
    );

    return {
      id,
      plan_id: planId,
      plan_version: planVersion,
      assigned_at: now,
      current_position: 0,
      active: true,
    };
  },

  advance(assignmentId: string): void {
    const db = getDatabase();
    db.runSync(
      'UPDATE plan_assignment SET current_position = current_position + 1 WHERE id = ?;',
      [assignmentId]
    );
  },
};
