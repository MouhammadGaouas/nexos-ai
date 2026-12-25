import { StyleSheet, Text as RNText, type TextProps } from 'react-native';

import { localizeFontFamily, NexosFonts } from '@/constants/nexos-theme';
import { useLanguage } from '@/i18n/LanguageProvider';

type AppTextProps = TextProps & {
  ltr?: boolean;
};

export function AppText({ style, ltr = false, ...props }: AppTextProps) {
  const { language, isRtl } = useLanguage();

  if (!isRtl) {
    return <RNText style={style} {...props} />;
  }

  const flat = StyleSheet.flatten(style) ?? {};
  const localizedStyle = {
    ...flat,
    fontFamily:
      localizeFontFamily(flat.fontFamily, language, ltr) ?? NexosFonts.body,
    writingDirection: ltr ? ('ltr' as const) : ('rtl' as const),
    textAlign:
      ltr && flat.textAlign !== 'center'
        ? ('left' as const)
        : flat.textAlign === 'center'
          ? ('center' as const)
          : ('right' as const),
    letterSpacing: ltr ? flat.letterSpacing : 0,
  };

  return <RNText style={localizedStyle} {...props} />;
}
