// ─── Content types (bundled JSON, read-only) ─────────────────────────────────

export interface Exercise {
  id: string;
  name: string;
  equipment: 'none' | 'dumbbell' | 'band' | 'gym';
  muscle_groups: string[];
  demo_asset: string;
  cues: string[];
  default_tempo: string;
  unit: 'reps' | 'seconds';
}

export interface PlanBlock {
  exerciseId: string;
  sets: number;
  reps?: number;
  seconds?: number;
  rest: number;
}

export interface PlanSessionTemplate {
  name: string;
  focus_area: string;
  blocks: PlanBlock[];
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  goal: Array<'lose' | 'tone' | 'build' | 'move'>;
  level: 'beginner' | 'returning' | 'intermediate';
  days_per_week: number;
  equipment: 'none' | 'home' | 'gym';
  session_minutes: number;
  version: number;
  sessions: PlanSessionTemplate[];
}

// ─── Onboarding ───────────────────────────────────────────────────────────────

export type Goal = 'lose' | 'tone' | 'build' | 'move';
export type Experience = 'beginner' | 'returning' | 'intermediate';
export type DaysPerWeek = 2 | 3 | 4;
export type Equipment = 'none' | 'home' | 'gym';
export type SessionMinutes = 10 | 20 | 30;

export interface OnboardingAnswers {
  goal?: Goal;
  experience?: Experience;
  days_per_week?: DaysPerWeek;
  equipment?: Equipment;
  session_minutes?: SessionMinutes;
  why?: string;
}

// ─── User data (SQLite) ───────────────────────────────────────────────────────

export interface Profile {
  id: string;
  goal: Goal;
  experience: Experience;
  days_per_week: DaysPerWeek;
  equipment: Equipment;
  session_minutes: SessionMinutes;
  why?: string;
  created_at: string;
}

export interface PlanAssignment {
  id: string;
  plan_id: string;
  plan_version: number;
  assigned_at: string;
  current_position: number;
  active: boolean;
}

export type SessionStatus = 'planned' | 'in_progress' | 'completed' | 'skipped';

export interface SessionRecord {
  id: string;
  assignment_id: string;
  scheduled_for?: string;
  status: SessionStatus;
  started_at?: string;
  completed_at?: string;
  duration_seconds?: number;
}

export type RPE = 'easy' | 'ok' | 'hard';

export interface SetLog {
  id: string;
  session_id: string;
  exercise_id: string;
  set_index: number;
  reps?: number;
  seconds?: number;
  weight?: number;
  rpe?: RPE;
}

export interface Streak {
  id: string;
  current_count: number;
  longest_count: number;
  last_active_date: string;
  grace_remaining: number;
  freeze_active_until?: string;
}

// ─── Engine outputs ───────────────────────────────────────────────────────────

export interface ActiveBlock {
  exerciseId: string;
  exercise: Exercise;
  sets: number;
  reps?: number;
  seconds?: number;
  rest: number;
}

export interface DerivedSession {
  templateIndex: number;
  name: string;
  focus_area: string;
  blocks: ActiveBlock[];
  estimated_minutes: number;
}

export interface CelebrationConfig {
  title: string;
  subtitle: string;
  streakCount: number;
  isFirstSession: boolean;
  isMilestone: boolean;
}

export interface NudgeConfig {
  scheduledFor: Date;
  title: string;
  body: string;
}

export interface MotivationResult {
  streak: Streak;
  celebration: CelebrationConfig;
  nextNudge: NudgeConfig;
}

// ─── Active session (player state) ───────────────────────────────────────────

export interface ActiveSession {
  id: string;
  assignmentId: string;
  name: string;
  focus_area: string;
  blocks: ActiveBlock[];
  startedAt: string;
  templateIndex: number;
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export type AnalyticsEvent =
  | 'onboarding_started'
  | 'onboarding_step_completed'
  | 'onboarding_finished'
  | 'plan_assigned'
  | 'first_session_started'
  | 'first_session_completed'
  | 'session_started'
  | 'session_completed'
  | 'streak_incremented'
  | 'forgiveness_used'
  | 'nudge_sent'
  | 'app_opened_from_nudge';

export interface AnalyticsPayload {
  event: AnalyticsEvent;
  props?: Record<string, string | number | boolean | undefined>;
  timestamp: string;
}
