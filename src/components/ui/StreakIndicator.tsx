import React from 'react';
import { View, Text, StyleSheet, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

interface StreakIndicatorProps {
  count: number;
  gracePending?: boolean;
  frozen?: boolean;
  style?: ViewStyle;
}

export function StreakIndicator({
  count,
  gracePending = false,
  frozen = false,
  style,
}: StreakIndicatorProps) {
  const { colors, spacing, typography } = useTheme();

  const flame = frozen ? '❄️' : gracePending ? '🛡️' : '🔥';
  const stateLabel = frozen ? 'Frozen' : gracePending ? 'Protected' : null;

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.flame} accessibilityLabel={flame === '🔥' ? 'flame' : flame === '❄️' ? 'frozen' : 'protected'}>
        {flame}
      </Text>
      <Text
        style={[typography.styles.counterSmall, { color: colors.amber }]}
        accessibilityLabel={`${count} day streak`}
      >
        {count}
      </Text>
      {stateLabel ? (
        <Text
          style={[
            typography.styles.caption,
            { color: colors.textMuted, marginLeft: spacing[1] },
          ]}
        >
          {stateLabel}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  flame: {
    fontSize: 28,
  },
});
