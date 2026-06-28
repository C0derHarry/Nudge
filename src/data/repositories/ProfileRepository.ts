import * as Crypto from 'expo-crypto';
import { getDatabase } from '../db/database';
import type { Profile, OnboardingAnswers } from '../../types';

type ProfileRow = {
  id: string;
  goal: string;
  experience: string;
  days_per_week: number;
  equipment: string;
  session_minutes: number;
  why: string | null;
  created_at: string;
};

function rowToProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    goal: row.goal as Profile['goal'],
    experience: row.experience as Profile['experience'],
    days_per_week: row.days_per_week as Profile['days_per_week'],
    equipment: row.equipment as Profile['equipment'],
    session_minutes: row.session_minutes as Profile['session_minutes'],
    why: row.why ?? undefined,
    created_at: row.created_at,
  };
}

export const ProfileRepository = {
  get(): Profile | null {
    const db = getDatabase();
    const row = db.getFirstSync<ProfileRow>('SELECT * FROM profile LIMIT 1;');
    return row ? rowToProfile(row) : null;
  },

  save(answers: Required<Omit<OnboardingAnswers, 'why'>> & Pick<OnboardingAnswers, 'why'>): Profile {
    const db = getDatabase();
    const existing = ProfileRepository.get();
    const now = new Date().toISOString();

    if (existing) {
      db.runSync(
        `UPDATE profile
         SET goal = ?, experience = ?, days_per_week = ?, equipment = ?, session_minutes = ?, why = ?
         WHERE id = ?;`,
        [
          answers.goal,
          answers.experience,
          answers.days_per_week,
          answers.equipment,
          answers.session_minutes,
          answers.why ?? null,
          existing.id,
        ]
      );
      return { ...existing, ...answers };
    }

    const id = Crypto.randomUUID();
    db.runSync(
      `INSERT INTO profile (id, goal, experience, days_per_week, equipment, session_minutes, why, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        answers.goal,
        answers.experience,
        answers.days_per_week,
        answers.equipment,
        answers.session_minutes,
        answers.why ?? null,
        now,
      ]
    );

    return {
      id,
      goal: answers.goal,
      experience: answers.experience,
      days_per_week: answers.days_per_week,
      equipment: answers.equipment,
      session_minutes: answers.session_minutes,
      why: answers.why,
      created_at: now,
    };
  },
};
