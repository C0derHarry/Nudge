import * as Crypto from 'expo-crypto';
import { getDatabase } from '../db/database';
import type { SessionRecord, SetLog, SessionStatus } from '../../types';

type SessionRow = {
  id: string;
  assignment_id: string;
  scheduled_for: string | null;
  status: string;
  started_at: string | null;
  completed_at: string | null;
  duration_seconds: number | null;
};

type SetLogRow = {
  id: string;
  session_id: string;
  exercise_id: string;
  set_index: number;
  reps: number | null;
  seconds: number | null;
  weight: number | null;
  rpe: string | null;
};

function rowToSession(row: SessionRow): SessionRecord {
  return {
    id: row.id,
    assignment_id: row.assignment_id,
    scheduled_for: row.scheduled_for ?? undefined,
    status: row.status as SessionStatus,
    started_at: row.started_at ?? undefined,
    completed_at: row.completed_at ?? undefined,
    duration_seconds: row.duration_seconds ?? undefined,
  };
}

export const SessionRepository = {
  createPlanned(assignmentId: string, scheduledFor?: string): SessionRecord {
    const db = getDatabase();
    const id = Crypto.randomUUID();
    db.runSync(
      `INSERT INTO sessions (id, assignment_id, scheduled_for, status)
       VALUES (?, ?, ?, 'planned');`,
      [id, assignmentId, scheduledFor ?? null]
    );
    return {
      id,
      assignment_id: assignmentId,
      scheduled_for: scheduledFor,
      status: 'planned',
    };
  },

  getInProgressForAssignment(assignmentId: string): SessionRecord | null {
    const db = getDatabase();
    const row = db.getFirstSync<SessionRow>(
      `SELECT * FROM sessions WHERE assignment_id = ? AND status = 'in_progress' LIMIT 1;`,
      [assignmentId]
    );
    return row ? rowToSession(row) : null;
  },

  getPlannedForToday(assignmentId: string): SessionRecord | null {
    const db = getDatabase();
    const today = new Date().toISOString().split('T')[0];
    const row = db.getFirstSync<SessionRow>(
      `SELECT * FROM sessions
       WHERE assignment_id = ? AND status = 'planned' AND scheduled_for = ?
       LIMIT 1;`,
      [assignmentId, today]
    );
    return row ? rowToSession(row) : null;
  },

  getById(id: string): SessionRecord | null {
    const db = getDatabase();
    const row = db.getFirstSync<SessionRow>('SELECT * FROM sessions WHERE id = ?;', [id]);
    return row ? rowToSession(row) : null;
  },

  start(sessionId: string): void {
    const db = getDatabase();
    db.runSync(
      `UPDATE sessions SET status = 'in_progress', started_at = ? WHERE id = ?;`,
      [new Date().toISOString(), sessionId]
    );
  },

  complete(sessionId: string, logs: Omit<SetLog, 'id'>[]): void {
    const db = getDatabase();
    const now = new Date().toISOString();

    const session = db.getFirstSync<{ started_at: string | null }>(
      'SELECT started_at FROM sessions WHERE id = ?;',
      [sessionId]
    );

    let durationSeconds: number | undefined;
    if (session?.started_at) {
      durationSeconds = Math.round(
        (new Date(now).getTime() - new Date(session.started_at).getTime()) / 1000
      );
    }

    db.runSync(
      `UPDATE sessions SET status = 'completed', completed_at = ?, duration_seconds = ? WHERE id = ?;`,
      [now, durationSeconds ?? null, sessionId]
    );

    for (const log of logs) {
      const logId = Crypto.randomUUID();
      db.runSync(
        `INSERT INTO session_logs (id, session_id, exercise_id, set_index, reps, seconds, weight, rpe)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          logId,
          sessionId,
          log.exercise_id,
          log.set_index,
          log.reps ?? null,
          log.seconds ?? null,
          log.weight ?? null,
          log.rpe ?? null,
        ]
      );
    }
  },

  history(assignmentId: string, limit = 20): SessionRecord[] {
    const db = getDatabase();
    return db
      .getAllSync<SessionRow>(
        `SELECT * FROM sessions
         WHERE assignment_id = ? AND status = 'completed'
         ORDER BY completed_at DESC
         LIMIT ?;`,
        [assignmentId, limit]
      )
      .map(rowToSession);
  },

  completedCount(assignmentId: string): number {
    const db = getDatabase();
    const row = db.getFirstSync<{ count: number }>(
      `SELECT COUNT(*) as count FROM sessions WHERE assignment_id = ? AND status = 'completed';`,
      [assignmentId]
    );
    return row?.count ?? 0;
  },

  getLogs(sessionId: string): SetLog[] {
    const db = getDatabase();
    return db
      .getAllSync<SetLogRow>(
        'SELECT * FROM session_logs WHERE session_id = ? ORDER BY set_index ASC;',
        [sessionId]
      )
      .map((row) => ({
        id: row.id,
        session_id: row.session_id,
        exercise_id: row.exercise_id,
        set_index: row.set_index,
        reps: row.reps ?? undefined,
        seconds: row.seconds ?? undefined,
        weight: row.weight ?? undefined,
        rpe: row.rpe as SetLog['rpe'] ?? undefined,
      }));
  },

  allCompletedSessions(): SessionRecord[] {
    const db = getDatabase();
    return db
      .getAllSync<SessionRow>(
        `SELECT * FROM sessions WHERE status = 'completed' ORDER BY completed_at DESC;`
      )
      .map(rowToSession);
  },
};
