import React from 'react';
import { View, Text, StyleSheet, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Button } from './Button';

interface TodayCardProps {
  sessionName: string;
  focusArea: string;
  estimatedMinutes: number;
  moveCount: number;
  isCompleted?: boolean;
  isComeback?: boolean;
  onStart: () => void;
  style?: ViewStyle;
}

export function TodayCard({
  sessionName,
  focusArea,
  estimatedMinutes,
  moveCount,
  isCompleted = false,
  isComeback = false,
  onStart,
  style,
}: TodayCardProps) {
  const { colors, spacing, radius, typography } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.xl,
          padding: spacing[6],
          borderColor: colors.divider,
        },
        style,
      ]}
    >
      {isComeback ? (
        <Text
          style={[
            typography.styles.label,
            { color: colors.amber, marginBottom: spacing[3] },
          ]}
        >
          Welcome back
        </Text>
      ) : null}

      <Text
        style={[
          typography.styles.heading2,
          { color: colors.textPrimary, marginBottom: spacing[1] },
        ]}
      >
        {sessionName}
      </Text>

      <Text
        style={[
          typography.styles.body,
          { color: colors.textSecondary, marginBottom: spacing[5] },
        ]}
      >
        {focusArea}
      </Text>

      <View style={[styles.stats, { marginBottom: spacing[6] }]}>
        <Stat label="minutes" value={String(estimatedMinutes)} colors={colors} typography={typography} />
        <View style={[styles.statDivider, { backgroundColor: colors.divider }]} />
        <Stat label="moves" value={String(moveCount)} colors={colors} typography={typography} />
      </View>

      {isCompleted ? (
        <View
          style={[
            styles.completedBadge,
            { backgroundColor: colors.mint + '20', borderRadius: radius.md, padding: spacing[4] },
          ]}
        >
          <Text style={[typography.styles.bodyMedium, { color: colors.mint, textAlign: 'center' }]}>
            Done for today
          </Text>
        </View>
      ) : (
        <Button
          label={isComeback ? "Let's ease in" : 'Start workout'}
          onPress={onStart}
          accessibilityHint="Begins your workout session"
        />
      )}
    </View>
  );
}

function Stat({
  label,
  value,
  colors,
  typography,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>['colors'];
  typography: ReturnType<typeof useTheme>['typography'];
}) {
  return (
    <View style={styles.statItem}>
      <Text style={[typography.styles.counterSmall, { color: colors.textPrimary }]}>{value}</Text>
      <Text style={[typography.styles.caption, { color: colors.textMuted, marginTop: 2 }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 40,
    marginHorizontal: 16,
  },
});

