export const colors = {
  // Brand
  ember: '#E8562A',
  emberLight: '#F0744D',
  emberDark: '#C44018',

  // Success / progress
  mint: '#4DB8A4',
  mintLight: '#6ECAB8',
  mintDark: '#3A9A88',

  // Streak / reward
  amber: '#F5A623',
  amberLight: '#F7B94A',
  amberDark: '#D48B0F',

  // Surfaces — light mode
  backgroundLight: '#FAF8F5',
  surfaceLight: '#FFFFFF',
  surfaceElevatedLight: '#F2EDE8',

  // Surfaces — dark mode
  backgroundDark: '#1A1612',
  surfaceDark: '#242018',
  surfaceElevatedDark: '#2E2920',

  // Text
  textPrimaryLight: '#1A1612',
  textSecondaryLight: '#6B6460',
  textMutedLight: '#A09890',

  textPrimaryDark: '#FAF8F5',
  textSecondaryDark: '#C4BCB8',
  textMutedDark: '#7A726E',

  // Dividers
  dividerLight: '#E8E0D8',
  dividerDark: '#2E2920',

  // Utility
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // State
  success: '#4DB8A4',
  warning: '#F5A623',
  error: '#D94F4F',
  neutral: '#8A8280',
} as const;

export type ColorKey = keyof typeof colors;
