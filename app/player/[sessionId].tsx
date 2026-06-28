import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../../src/theme';
import { WorkoutStep } from '../../src/components/ui/WorkoutStep';
import { useSessionStore } from '../../src/stores/sessionStore';
import { useStreakStore } from '../../src/stores/streakStore';
import { SessionRepository } from '../../src/data/repositories/SessionRepository';
import { AssignmentRepository } from '../../src/data/repositories/AssignmentRepository';
import { Store } from '../../src/data/mmkv/store';
import { AnalyticsService } from '../../src/services/AnalyticsService';
import type { RPE } from '../../src/types';

export default function PlayerScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const router = useRouter();
  const { colors, spacing, typography } = useTheme();

  const {
    activeSession,
    currentBlockIndex,
    currentSetIndex,
    addLog,
    advanceSet,
    advanceBlock,
    isLastBlock,
    isLastSet,
    getAllLogs,
    clearSession,
  } = useSessionStore();

  const { recordActivity } = useStreakStore();

  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!activeSession || activeSession.id !== sessionId) {
      // Session data was lost (e.g., app restart) — go back
      router.back();
    }
  }, [activeSession, sessionId, router]);

  if (!activeSession || activeSession.id !== sessionId) return null;

  const blocks = activeSession.blocks;
  const currentBlock = blocks[currentBlockIndex];
  const totalBlocks = blocks.length;

  const handleSetComplete = (rpe: RPE) => {
    if (!currentBlock) return;

    addLog({
      exercise_id: currentBlock.exerciseId,
      set_index: currentSetIndex,
      reps: currentBlock.reps,
      seconds: currentBlock.seconds,
      rpe,
    });

    const lastSet = isLastSet();
    const lastBlock = isLastBlock();

    if (lastBlock && lastSet) {
      completeSession();
    } else if (lastSet) {
      advanceBlock();
    } else {
      advanceSet();
    }
  };

  const completeSession = () => {
    const logs = getAllLogs();
    SessionRepository.complete(activeSession.id, logs);

    // Advance the plan cursor
    AssignmentRepository.advance(activeSession.assignmentId);

    // Update streak
    const today = new Date().toISOString().split('T')[0];
    const isFirstEver = !Store.hasCompletedFirstSession();

    recordActivity(today, isFirstEver);

    if (isFirstEver) {
      Store.markFirstSessionCompleted();
      AnalyticsService.track('first_session_completed');
    }

    AnalyticsService.track('session_completed', {
      session_id: activeSession.id,
      blocks_count: totalBlocks,
    });

    // Signal Today screen to show celebration on return
    Store.setCelebrationPending(true);
    Store.setActiveSessionId(undefined);

    clearSession();
    setDone(true);

    // Navigate back to Today
    router.replace('/(tabs)');
  };

  const handleQuit = () => {
    Alert.alert(
      'Leave workout?',
      "Your progress this session won't be saved.",
      [
        { text: 'Keep going', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            Store.setActiveSessionId(undefined);
            clearSession();
            router.back();
          },
        },
      ]
    );
  };

  if (done) return null;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: spacing[6],
            paddingVertical: spacing[4],
            borderBottomColor: colors.divider,
            borderBottomWidth: 1,
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleQuit}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityLabel="Leave workout"
          accessibilityRole="button"
        >
          <Text style={[typography.styles.body, { color: colors.textMuted }]}>✕</Text>
        </TouchableOpacity>

        {/* Progress bar */}
        <View style={[styles.progressTrack, { backgroundColor: colors.divider }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.ember,
                width: `${((currentBlockIndex + 1) / totalBlocks) * 100}%`,
                borderRadius: 2,
              },
            ]}
            accessibilityLabel={`Exercise ${currentBlockIndex + 1} of ${totalBlocks}`}
          />
        </View>

        <Text style={[typography.styles.caption, { color: colors.textMuted }]}>
          {currentBlockIndex + 1} / {totalBlocks}
        </Text>
      </View>

      {/* Session name */}
      <View style={{ paddingHorizontal: spacing[6], paddingTop: spacing[4] }}>
        <Text style={[typography.styles.label, { color: colors.textMuted }]}>
          {activeSession.name} · {activeSession.focus_area}
        </Text>
      </View>

      {/* Workout step */}
      {currentBlock && (
        <WorkoutStep
          block={currentBlock}
          setIndex={currentSetIndex}
          totalSets={currentBlock.sets}
          onSetComplete={handleSetComplete}
          style={{ flex: 1 }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
});
