import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTheme } from '../../src/theme';
import { AssignmentRepository } from '../../src/data/repositories/AssignmentRepository';
import { SessionRepository } from '../../src/data/repositories/SessionRepository';
import { useStreakStore } from '../../src/stores/streakStore';
import { StreakIndicator } from '../../src/components/ui/StreakIndicator';
import type { SessionRecord } from '../../src/types';

interface LifetimeTotals {
  totalWorkouts: number;
  totalMinutes: number;
}

export default function ProgressScreen() {
  const { colors, spacing, typography, radius } = useTheme();
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [totals, setTotals] = useState<LifetimeTotals>({ totalWorkouts: 0, totalMinutes: 0 });
  const [calendarDates, setCalendarDates] = useState<Set<string>>(new Set());
  const [refreshing, setRefreshing] = useState(false);

  const { streak, load: loadStreak } = useStreakStore();

  const load = useCallback(() => {
    loadStreak();
    const assignment = AssignmentRepository.getActive();
    if (!assignment) return;

    const history = SessionRepository.history(assignment.id, 50);
    setSessions(history);

    const all = SessionRepository.allCompletedSessions();
    const minutes = all.reduce((acc, s) => acc + Math.round((s.duration_seconds ?? 0) / 60), 0);
    setTotals({ totalWorkouts: all.length, totalMinutes: minutes });

    const dates = new Set(all.map((s) => (s.completed_at ?? '').split('T')[0]).filter(Boolean));
    setCalendarDates(dates);
  }, [loadStreak]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
    setRefreshing(false);
  }, [load]);

  // Build last 28 days for heatmap
  const last28 = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - i));
    return d.toISOString().split('T')[0];
  });

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ padding: spacing[6], paddingBottom: spacing[12] }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[typography.styles.heading3, { color: colors.textPrimary, marginBottom: spacing[6] }]}>
          Progress
        </Text>

        {/* Streak */}
        {streak && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderRadius: radius.xl,
                padding: spacing[6],
                borderColor: colors.divider,
                marginBottom: spacing[4],
              },
            ]}
          >
            <Text
              style={[typography.styles.label, { color: colors.textMuted, marginBottom: spacing[3] }]}
            >
              Current streak
            </Text>
            <StreakIndicator count={streak.current_count} />
            {streak.longest_count > 0 && (
              <Text
                style={[typography.styles.bodySmall, { color: colors.textMuted, marginTop: spacing[3] }]}
              >
                Best: {streak.longest_count} {streak.longest_count === 1 ? 'day' : 'days'}
              </Text>
            )}
          </View>
        )}

        {/* Lifetime totals */}
        <View
          style={[
            styles.card,
            styles.row,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              padding: spacing[6],
              borderColor: colors.divider,
              marginBottom: spacing[4],
            },
          ]}
        >
          <TotalStat
            value={String(totals.totalWorkouts)}
            label="workouts"
            colors={colors}
            typography={typography}
          />
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <TotalStat
            value={String(totals.totalMinutes)}
            label="minutes moved"
            colors={colors}
            typography={typography}
          />
        </View>

        {/* Activity heatmap — last 28 days */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              padding: spacing[6],
              borderColor: colors.divider,
              marginBottom: spacing[4],
            },
          ]}
        >
          <Text style={[typography.styles.label, { color: colors.textMuted, marginBottom: spacing[4] }]}>
            Last 4 weeks
          </Text>
          <View style={styles.heatmap}>
            {last28.map((date) => {
              const active = calendarDates.has(date);
              const isToday = date === new Date().toISOString().split('T')[0];
              return (
                <View
                  key={date}
                  style={[
                    styles.heatCell,
                    {
                      backgroundColor: active
                        ? colors.mint
                        : isToday
                          ? colors.divider
                          : colors.surfaceElevated,
                      borderRadius: 4,
                      borderWidth: isToday ? 1.5 : 0,
                      borderColor: isToday ? colors.textMuted : 'transparent',
                    },
                  ]}
                  accessibilityLabel={`${date}${active ? ', completed' : ''}`}
                />
              );
            })}
          </View>
          <View style={[styles.heatmapLegend, { marginTop: spacing[3] }]}>
            <View style={[styles.legendDot, { backgroundColor: colors.surfaceElevated, borderRadius: 3 }]} />
            <Text style={[typography.styles.caption, { color: colors.textMuted }]}>Rest</Text>
            <View style={[styles.legendDot, { backgroundColor: colors.mint, borderRadius: 3, marginLeft: spacing[3] }]} />
            <Text style={[typography.styles.caption, { color: colors.textMuted }]}>Active</Text>
          </View>
        </View>

        {/* Win history */}
        {sessions.length > 0 && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderRadius: radius.xl,
                padding: spacing[6],
                borderColor: colors.divider,
              },
            ]}
          >
            <Text style={[typography.styles.label, { color: colors.textMuted, marginBottom: spacing[4] }]}>
              Recent sessions
            </Text>
            {sessions.slice(0, 10).map((session, i) => (
              <SessionRow key={session.id} session={session} index={i} colors={colors} typography={typography} spacing={spacing} />
            ))}
          </View>
        )}

        {sessions.length === 0 && (
          <View style={{ alignItems: 'center', paddingTop: spacing[10] }}>
            <Text style={[typography.styles.body, { color: colors.textMuted, textAlign: 'center' }]}>
              {"Your wins will show up here.\nComplete your first workout to get started."}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function TotalStat({
  value,
  label,
  colors,
  typography,
}: {
  value: string;
  label: string;
  colors: ReturnType<typeof useTheme>['colors'];
  typography: ReturnType<typeof useTheme>['typography'];
}) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={[typography.styles.counterSmall, { color: colors.textPrimary }]}>{value}</Text>
      <Text style={[typography.styles.caption, { color: colors.textMuted, marginTop: 2 }]}>{label}</Text>
    </View>
  );
}

function SessionRow({
  session,
  index,
  colors,
  typography,
  spacing,
}: {
  session: SessionRecord;
  index: number;
  colors: ReturnType<typeof useTheme>['colors'];
  typography: ReturnType<typeof useTheme>['typography'];
  spacing: ReturnType<typeof useTheme>['spacing'];
}) {
  const date = session.completed_at
    ? new Date(session.completed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : '—';
  const duration = session.duration_seconds
    ? `${Math.round(session.duration_seconds / 60)} min`
    : '';

  return (
    <View
      style={[
        styles.sessionRow,
        {
          borderTopWidth: index === 0 ? 0 : 1,
          borderColor: colors.divider,
          paddingVertical: spacing[3],
        },
      ]}
    >
      <View style={[styles.sessionDot, { backgroundColor: colors.mint }]} />
      <View style={{ flex: 1 }}>
        <Text style={[typography.styles.bodyMedium, { color: colors.textPrimary }]}>
          Session {index + 1}
        </Text>
        <Text style={[typography.styles.caption, { color: colors.textMuted }]}>
          {date} {duration ? `· ${duration}` : ''}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  card: {
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 40,
  },
  heatmap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  heatCell: {
    width: '11.5%',
    aspectRatio: 1,
  },
  heatmapLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 12,
    height: 12,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sessionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
