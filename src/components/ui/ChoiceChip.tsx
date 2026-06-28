import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

interface ChoiceChipProps {
  label: string;
  subtitle?: string;
  selected?: boolean;
  onPress: () => void;
  style?: ViewStyle;
}

export function ChoiceChip({ label, subtitle, selected = false, onPress, style }: ChoiceChipProps) {
  const { colors, spacing, radius, typography } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: selected ? colors.ember : colors.surfaceElevated,
          borderColor: selected ? colors.ember : colors.divider,
          borderRadius: radius.lg,
          paddingHorizontal: spacing[5],
          paddingVertical: spacing[4],
        },
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.78}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label + (subtitle ? `, ${subtitle}` : '')}
    >
      <Text
        style={[
          typography.styles.bodyMedium,
          { color: selected ? colors.white : colors.textPrimary, fontWeight: '600' },
        ]}
      >
        {label}
      </Text>
      {subtitle ? (
        <Text
          style={[
            typography.styles.bodySmall,
            { color: selected ? 'rgba(255,255,255,0.8)' : colors.textSecondary, marginTop: 2 },
          ]}
        >
          {subtitle}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

interface ChoiceGroupProps {
  options: Array<{ label: string; subtitle?: string; value: string | number }>;
  selected: string | number | undefined;
  onSelect: (value: string | number) => void;
}

export function ChoiceGroup({ options, selected, onSelect }: ChoiceGroupProps) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing[3] }}>
      {options.map((opt) => (
        <ChoiceChip
          key={String(opt.value)}
          label={opt.label}
          subtitle={opt.subtitle}
          selected={selected === opt.value}
          onPress={() => onSelect(opt.value)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1.5,
    width: '100%',
  },
});
