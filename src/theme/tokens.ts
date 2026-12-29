export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 8, md: 14, lg: 20 } as const;

export const typography = {
  title: { fontSize: 25, fontWeight: '800' as const, lineHeight: 31 },
  subtitle: { fontSize: 17, fontWeight: '700' as const, lineHeight: 23 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '500' as const, lineHeight: 18 },
} as const;

export const lightColors = {
  primary: '#E11D48',
  onPrimary: '#FFFFFF',
  background: '#F6F7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#FFF1F2',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  danger: '#DC2626',
  success: '#2563EB',
  onSuccess: '#FFFFFF',
  warning: '#D97706',
  onWarning: '#0F172A',
};

export type ThemeColors = typeof lightColors;

export const darkColors: ThemeColors = {
  primary: '#FB7185',
  onPrimary: '#1F070D',
  background: '#0B0F19',
  surface: '#141A29',
  surfaceAlt: '#261722',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  border: '#263044',
  danger: '#F87171',
  success: '#60A5FA',
  onSuccess: '#0F172A',
  warning: '#FBBF24',
  onWarning: '#0F172A',
};