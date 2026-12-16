// mobile/src/theme.ts

export const colors = {
  primary: '#0F172A',      // Bleu nuit
  primaryLight: '#1E293B',
  secondary: '#16A34A',    // Vert gazon
  secondaryLight: '#DCFCE7',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#1E293B',
  textMuted: '#64748B',
  textLight: '#94A3B8',
  success: '#16A34A',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
  border: '#E2E8F0',
};

export const spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32,
};

export const typography = {
  h1: { fontSize: 32, fontWeight: 'bold' as const, color: colors.text },
  h2: { fontSize: 24, fontWeight: 'bold' as const, color: colors.text },
  h3: { fontSize: 20, fontWeight: 'bold' as const, color: colors.text },
  body: { fontSize: 16, color: colors.text },
  caption: { fontSize: 14, color: colors.textMuted },
};

export const theme = {
  colors,
  spacing,
  typography,
  radius: { sm: 8, md: 12, lg: 16, full: 9999 },
};