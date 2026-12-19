export const MouhTheme = {
  bg: '#0A0512',
  bgDeep: '#06030B',
  bgPurple: '#1B0B33',
  panel: 'rgba(255, 255, 255, 0.05)',
  panel2: 'rgba(255, 255, 255, 0.08)',
  panelSolid: '#150D21',
  line: 'rgba(255, 255, 255, 0.08)',
  lineStrong: 'rgba(255, 255, 255, 0.14)',
  text: '#FFFFFF',
  muted: '#A69DB3',
  mutedDim: '#7E7490',
  blue: '#8B5CF6',
  cyan: '#C4B5FD',
  green: '#4ADE80',
  orange: '#FBBF24',
  violet: '#8B5CF6',
  violetBright: '#A855F7',
  violetSoft: '#C4B5FD',
  pink: '#D946EF',
  glass: 'rgba(18, 11, 30, 0.72)',
  glassStrong: 'rgba(18, 11, 30, 0.92)',
} as const;

export type MouhThemeColor = keyof typeof MouhTheme;

export const MouhFonts = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
  mono: 'JetBrainsMono_400Regular',
} as const;
