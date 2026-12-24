export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 6, md: 12, lg: 20 } as const;

export const typography = {
  title: { fontSize: 24, fontWeight: '700' as const, lineHeight: 30 },
  subtitle: { fontSize: 18, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
} as const;

export const lightColors = {
  primary: '#0F766E',
  onPrimary: '#FFFFFF',
  background: '#F8FAF9',
  surface: '#FFFFFF',
  surfaceAlt: '#E6F2F0',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#D8E0DE',
  danger: '#DC2626',
  success: '#15803D',
  onSuccess: '#FFFFFF',
  warning: '#F59E0B',
  onWarning: '#0F172A',
};

export type ThemeColors = typeof lightColors;

export const darkColors: ThemeColors = {
  primary: '#2DD4BF',
  onPrimary: '#042F2E',
  background: '#0B1215',
  surface: '#152024',
  surfaceAlt: '#1F2D33',
  text: '#F1F5F9',
  textMuted: '#94A3B8',
  border: '#2A3A41',
  danger: '#F87171',
  success: '#4ADE80',
  onSuccess: '#042F2E',
  warning: '#FBBF24',
  onWarning: '#042F2E',
};