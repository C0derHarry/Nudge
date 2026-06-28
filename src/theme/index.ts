import { useColorScheme } from 'react-native';
import { colors } from './colors';
import { typography } from './typography';
import { spacing, radius, hitSlop } from './spacing';

export { colors, typography, spacing, radius, hitSlop };

export function useTheme() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';

  return {
    dark,
    colors: {
      ...colors,
      background: dark ? colors.backgroundDark : colors.backgroundLight,
      surface: dark ? colors.surfaceDark : colors.surfaceLight,
      surfaceElevated: dark ? colors.surfaceElevatedDark : colors.surfaceElevatedLight,
      textPrimary: dark ? colors.textPrimaryDark : colors.textPrimaryLight,
      textSecondary: dark ? colors.textSecondaryDark : colors.textSecondaryLight,
      textMuted: dark ? colors.textMutedDark : colors.textMutedLight,
      divider: dark ? colors.dividerDark : colors.dividerLight,
    },
    typography,
    spacing,
    radius,
    hitSlop,
  };
}

export type Theme = ReturnType<typeof useTheme>;
