import { type Language } from '@/i18n/translations';

export const NexosTheme = {
  surface: '#0D0E14',
  surfaceLow: '#12131C',
  surfaceContainer: '#171924',
  surfaceHigh: '#25283B',
  surfaceHighest: '#2E3145',
  primary: '#8B8DFF',
  onPrimary: '#0B0C18',
  primaryContainer: '#25274D',
  onPrimaryContainer: '#E1E2FF',
  secondary: '#25283B',
  onSecondary: '#F1F2F8',
  onSurface: '#F1F2F8',
  onSurfaceVariant: '#A6A9C2',
  outline: '#76788F',
  outlineVariant: '#2E3145',
  error: '#FF8887',
  onError: '#410006',
  success: '#3CBEAC',
  onSuccess: '#00201C',
} as const;

export type NexosThemeColor = keyof typeof NexosTheme;

export const NexosSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  section: 32,
  page: 16,
} as const;

export const NexosRadius = {
  sm: 6,
  default: 10,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const NexosFonts = {
  display: 'CrimsonPro_600SemiBold',
  body: 'Commissioner_400Regular',
  medium: 'Commissioner_500Medium',
  semibold: 'Commissioner_600SemiBold',
  bold: 'Commissioner_600SemiBold',
  mono: 'SplineSansMono_400Regular',
  monoMedium: 'SplineSansMono_500Medium',
} as const;

export const NexosArabicFonts = {
  display: 'NotoNaskhArabic_600SemiBold',
  body: 'NotoSansArabic_400Regular',
  medium: 'NotoSansArabic_500Medium',
  semibold: 'NotoSansArabic_600SemiBold',
  bold: 'NotoSansArabic_600SemiBold',
  mono: 'SplineSansMono_400Regular',
  monoMedium: 'SplineSansMono_500Medium',
} as const;

const ARABIC_FONT_MAP: Record<string, string> = {
  [NexosFonts.display]: NexosArabicFonts.display,
  [NexosFonts.body]: NexosArabicFonts.body,
  [NexosFonts.medium]: NexosArabicFonts.medium,
  [NexosFonts.semibold]: NexosArabicFonts.semibold,
  [NexosArabicFonts.display]: NexosArabicFonts.display,
  [NexosArabicFonts.body]: NexosArabicFonts.body,
  [NexosArabicFonts.medium]: NexosArabicFonts.medium,
  [NexosArabicFonts.semibold]: NexosArabicFonts.semibold,
};

export function localizeFontFamily(
  fontFamily: string | undefined,
  language: Language,
  forceLtr = false
): string | undefined {
  if (language !== 'ar' || forceLtr) return fontFamily;
  if (!fontFamily) return NexosArabicFonts.body;
  return ARABIC_FONT_MAP[fontFamily] ?? fontFamily;
}
