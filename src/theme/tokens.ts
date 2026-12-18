export const colors = {
  background: '#F4F6F8',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  navy900: '#0B1F3A',
  navy800: '#102A43',
  navy700: '#243B53',
  navy600: '#334E68',
  slate500: '#64748B',
  slate400: '#94A3B8',

  green700: '#166534',
  green600: '#15803D',
  green500: '#16A34A',
  green100: '#DCFCE7',
  green50: '#F0FDF4',
  greenBorder: '#BBF7D0',

  red700: '#B91C1C',
  red50: '#FEF2F2',
  redBorder: '#FECACA',

  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 6,
  md: 8,
  lg: 12,
  full: 9999,
} as const;

export const typography = {
  h1: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700' as const,
    color: colors.navy900,
    letterSpacing: -0.3,
  },
  h2: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '600' as const,
    color: colors.navy800,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
    color: colors.navy700,
  },
  bodyStrong: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600' as const,
    color: colors.navy900,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
    color: colors.slate500,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600' as const,
    color: colors.slate500,
    letterSpacing: 0.4,
    textTransform: 'uppercase' as const,
  },
} as const;
