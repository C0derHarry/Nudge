import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTheme } from '../../src/theme';
import { AssignmentRepository } from '../../src/data/repositories/AssignmentRepository';
import { SessionRepository } from '../../src/data/repositories/SessionRepository';
import { ProgressionEngine } from '../../src/engine/ProgressionEngine';
import { useStreakStore } from '../../src/stores/streakStore';
import { useSessionStore } from '../../src/stores/sessionStore';
import { Store } from '../../src/data/mmkv/store';
import { AnalyticsService } from '../../src/services/AnalyticsService';
import { NotificationService } from '../../src/services/NotificationService';
import { TodayCard } from '../../src/components/ui/TodayCard';
import { StreakIndicator } from '../../src/components/ui/StreakIndicator';
import { CelebrationOverlay } from '../../src/components/CelebrationOverlay';
import { MotivationEngine } from '../../src/engine/MotivationEngine';
import type { PlanAssignment, DerivedSession, CelebrationConfig, ActiveSession } from '../../src/types';

export default function TodayScreen() {
  const router = useRouter();
  const { colors, spacing, typography } = useTheme();

  const [assignment, setAssignment] = useState<PlanAssignment | null>(null);
  const [derived, setDerived] = useState<DerivedSession | null>(null);
  const [todaySessionId, setTodaySessionId] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [celebration, setCelebration] = useState<CelebrationConfig | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { streak, isComeback, load: loadStreak, applyForgiveness } = useStreakStore();
  const initSession = useSessionStore((s) => s.initSession);

  const load = useCallback(() => {
    const a = AssignmentRepository.getActive();
    setAssignment(a);

    if (!a) return;

    // Apply forgiveness on app open
    loadStreak();
    applyForgiveness();

    // Derive next session
    const history = SessionRepository.history(a.id, 20);
    const d = ProgressionEngine.nextSession(a, history);
    setDerived(d);

    // Check if today's session is already in progress or complete
    const inProgress = SessionRepository.getInProgressForAssignment(a.id);
    if (inProgress) {
      setTodaySessionId(inProgress.id);
      setIsCompleted(false);
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const planned = SessionRepository.getPlannedForToday(a.id);

    if (planned) {
      setTodaySessionId(planned.id);
      setIsCompleted(false);
    } else {
      // Check if last session was completed today
      const recent = SessionRepository.history(a.id, 1);
      if (recent[0]?.completed_at?.startsWith(today)) {
        setIsCompleted(true);
        setTodaySessionId(recent[0].id);
      }
    }
  }, [loadStreak, applyForgiveness]);

  // Reload data every time this screen comes into focus
  useFocusEffect(
    useCallback(() => {
      load();

      // Check if celebration is pending (set by player on completion)
      if (Store.getCelebrationPending()) {
        Store.setCelebrationPending(false);
        // Celebration config is stored temporarily — read from streakStore
        // (streak was already updated by player before navigating back)
        const currentStreak = useStreakStore.getState().streak;
        if (currentStreak) {
          const today = new Date().toISOString().split('T')[0];
          const isFirstEver = !Store.hasCompletedFirstSession();
          const result = MotivationEngine.onSessionCompleted(currentStreak, today, isFirstEver);
          setCelebration(result.celebration);
          setShowCelebration(true);

          NotificationService.schedule(result.nextNudge).catch(() => {});
          AnalyticsService.track('nudge_sent');
        }
      }
    }, [load])
  );

  const handleStartWorkout = () => {
    if (!assignment || !derived) return;

    let sessionId = todaySessionId;

    if (!sessionId) {
      const today = new Date().toISOString().split('T')[0];
      const record = SessionRepository.createPlanned(assignment.id, today);
      sessionId = record.id;
      setTodaySessionId(sessionId);
    }

    SessionRepository.start(sessionId);

    const isFirstEver = !Store.hasCompletedFirstSession();
    if (isFirstEver) {
      AnalyticsService.track('first_session_started');
    }
    AnalyticsService.track('session_started', { session_id: sessionId });

    const activeSession: ActiveSession = {
      id: sessionId,
      assignmentId: assignment.id,
      name: derived.name,
      focus_area: derived.focus_area,
      blocks: derived.blocks,
      startedAt: new Date().toISOString(),
      templateIndex: derived.templateIndex,
    };

    initSession(activeSession);
    Store.setActiveSessionId(sessionId);

    router.push(`/player/${sessionId}`);
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
    setRefreshing(false);
  }, [load]);

  if (!assignment || !derived) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={[styles.center, { padding: spacing[6] }]}>
          <Text style={[typography.styles.body, { color: colors.textMuted }]}>
            Setting up your plan…
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const moveCount = derived.blocks.length;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ padding: spacing[6], paddingBottom: spacing[12] }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[styles.header, { marginBottom: spacing[6] }]}>
          <Text style={[typography.styles.heading3, { color: colors.textPrimary }]}>Today</Text>
          {streak && streak.current_count > 0 && (
            <StreakIndicator
              count={streak.current_count}
              gracePending={streak.grace_remaining === 0}
              frozen={
                !!streak.freeze_active_until &&
                new Date().toISOString().split('T')[0] <= streak.freeze_active_until
              }
            />
          )}
        </View>

        {/* Today card */}
        <TodayCard
          sessionName={derived.name}
          focusArea={derived.focus_area}
          estimatedMinutes={derived.estimated_minutes}
          moveCount={moveCount}
          isCompleted={isCompleted}
          isComeback={isComeback}
          onStart={handleStartWorkout}
        />
      </ScrollView>

      <CelebrationOverlay
        visible={showCelebration}
        config={celebration}
        onDismiss={() => setShowCelebration(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
