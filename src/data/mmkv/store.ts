import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV({ id: 'nudge-store' });

// Typed helpers
export const Store = {
  // Onboarding
  isOnboardingComplete(): boolean {
    return storage.getBoolean('onboarding_complete') ?? false;
  },
  setOnboardingComplete(value: boolean): void {
    storage.set('onboarding_complete', value);
  },

  // Active session pointer
  getActiveSessionId(): string | undefined {
    return storage.getString('active_session_id');
  },
  setActiveSessionId(id: string | undefined): void {
    if (id === undefined) {
      storage.delete('active_session_id');
    } else {
      storage.set('active_session_id', id);
    }
  },

  // Cached assignment ID
  getActiveAssignmentId(): string | undefined {
    return storage.getString('active_assignment_id');
  },
  setActiveAssignmentId(id: string | undefined): void {
    if (id === undefined) {
      storage.delete('active_assignment_id');
    } else {
      storage.set('active_assignment_id', id);
    }
  },

  // First session tracking (for analytics)
  hasCompletedFirstSession(): boolean {
    return storage.getBoolean('first_session_completed') ?? false;
  },
  markFirstSessionCompleted(): void {
    storage.set('first_session_completed', true);
  },

  // Notification permission asked
  hasAskedNotificationPermission(): boolean {
    return storage.getBoolean('notification_permission_asked') ?? false;
  },
  setNotificationPermissionAsked(): void {
    storage.set('notification_permission_asked', true);
  },

  // Last nudge sent (for frequency capping)
  getLastNudgeDate(): string | undefined {
    return storage.getString('last_nudge_date');
  },
  setLastNudgeDate(date: string): void {
    storage.set('last_nudge_date', date);
  },

  // Analytics queue (offline events)
  getAnalyticsQueue(): string {
    return storage.getString('analytics_queue') ?? '[]';
  },
  setAnalyticsQueue(json: string): void {
    storage.set('analytics_queue', json);
  },

  // Celebration pending (set after session complete, read on Today screen return)
  getCelebrationPending(): boolean {
    return storage.getBoolean('celebration_pending') ?? false;
  },
  setCelebrationPending(value: boolean): void {
    storage.set('celebration_pending', value);
  },

  // Partial onboarding answers (for resumability)
  getOnboardingAnswers(): string | undefined {
    return storage.getString('onboarding_answers');
  },
  setOnboardingAnswers(json: string): void {
    storage.set('onboarding_answers', json);
  },
  clearOnboardingAnswers(): void {
    storage.delete('onboarding_answers');
  },
};
