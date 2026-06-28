import { Platform } from 'react-native';

const fontFamilyBase = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

export const typography = {
  fonts: {
    regular: fontFamilyBase,
    medium: fontFamilyBase,
    bold: fontFamilyBase,
  },

  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    '2xl': 28,
    '3xl': 36,
    '4xl': 48,
    display: 56,
  },

  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
  },

  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
  },

  // Preset styles for common text roles
  styles: {
    display: {
      fontSize: 48,
      fontWeight: '800' as const,
      lineHeight: 56,
      letterSpacing: -1,
    },
    heading1: {
      fontSize: 36,
      fontWeight: '700' as const,
      lineHeight: 44,
      letterSpacing: -0.5,
    },
    heading2: {
      fontSize: 28,
      fontWeight: '700' as const,
      lineHeight: 36,
      letterSpacing: -0.3,
    },
    heading3: {
      fontSize: 22,
      fontWeight: '600' as const,
      lineHeight: 30,
    },
    body: {
      fontSize: 16,
      fontWeight: '400' as const,
      lineHeight: 24,
    },
    bodyMedium: {
      fontSize: 16,
      fontWeight: '500' as const,
      lineHeight: 24,
    },
    bodySmall: {
      fontSize: 14,
      fontWeight: '400' as const,
      lineHeight: 20,
    },
    caption: {
      fontSize: 12,
      fontWeight: '400' as const,
      lineHeight: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: '600' as const,
      lineHeight: 18,
      letterSpacing: 0.2,
    },
    // Timer / streak counter — prominent
    counter: {
      fontSize: 56,
      fontWeight: '800' as const,
      lineHeight: 64,
      letterSpacing: -2,
    },
    counterSmall: {
      fontSize: 36,
      fontWeight: '700' as const,
      lineHeight: 44,
      letterSpacing: -1,
    },
  },
} as const;
