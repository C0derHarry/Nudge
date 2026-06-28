import * as Crypto from 'expo-crypto';
import { getDatabase } from '../db/database';
import type { Streak } from '../../types';

type StreakRow = {
  id: string;
  current_count: number;
  longest_count: number;
  last_active_date: string | null;
  grace_remaining: number;
  freeze_active_until: string | null;
};

const INITIAL_GRACE = 1;

function rowToStreak(row: StreakRow): Streak {
  return {
    id: row.id,
    current_count: row.current_count,
    longest_count: row.longest_count,
    last_active_date: row.last_active_date ?? '',
    grace_remaining: row.grace_remaining,
    freeze_active_until: row.freeze_active_until ?? undefined,
  };
}

export const StreakRepository = {
  get(): Streak {
    const db = getDatabase();
    const row = db.getFirstSync<StreakRow>('SELECT * FROM streak LIMIT 1;');

    if (row) return rowToStreak(row);

    // Bootstrap streak record on first access
    const id = Crypto.randomUUID();
    db.runSync(
      `INSERT INTO streak (id, current_count, longest_count, last_active_date, grace_remaining)
       VALUES (?, 0, 0, NULL, ?);`,
      [id, INITIAL_GRACE]
    );
    return {
      id,
      current_count: 0,
      longest_count: 0,
      last_active_date: '',
      grace_remaining: INITIAL_GRACE,
    };
  },

  save(streak: Streak): void {
    const db = getDatabase();
    db.runSync(
      `UPDATE streak
       SET current_count = ?, longest_count = ?, last_active_date = ?,
           grace_remaining = ?, freeze_active_until = ?
       WHERE id = ?;`,
      [
        streak.current_count,
        streak.longest_count,
        streak.last_active_date || null,
        streak.grace_remaining,
        streak.freeze_active_until ?? null,
        streak.id,
      ]
    );
  },
};
