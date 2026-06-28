import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { useTheme } from '../../theme';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityHint?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
  accessibilityHint,
}: ButtonProps) {
  const { colors, spacing, radius, typography } = useTheme();

  const isDisabled = disabled || loading;

  const containerStyle: ViewStyle[] = [
    styles.base,
    { borderRadius: radius.lg, paddingHorizontal: spacing[6], paddingVertical: spacing[4] },
  ];

  if (variant === 'primary') {
    containerStyle.push({
      backgroundColor: isDisabled ? colors.emberDark : colors.ember,
      opacity: isDisabled ? 0.6 : 1,
    });
  } else if (variant === 'secondary') {
    containerStyle.push({
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.divider,
      opacity: isDisabled ? 0.6 : 1,
    });
  } else {
    containerStyle.push({ opacity: isDisabled ? 0.4 : 1 });
  }

  if (style) containerStyle.push(style);

  const labelColor =
    variant === 'primary'
      ? colors.white
      : variant === 'secondary'
        ? colors.textPrimary
        : colors.ember;

  return (
    <TouchableOpacity
      style={containerStyle}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.82}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={labelColor} size="small" />
      ) : (
        <Text
          style={[
            typography.styles.bodyMedium,
            styles.label,
            { color: labelColor },
            textStyle,
          ]}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  label: {
    fontWeight: '600',
    fontSize: 17,
    textAlign: 'center',
  },
});
