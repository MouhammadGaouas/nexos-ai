import {
  StyleSheet,
  TextInput,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
} from 'react-native';

import {
  localizeFontFamily,
  NexosFonts,
  NexosTheme,
} from '@/constants/nexos-theme';
import { useLanguage } from '@/i18n/LanguageProvider';

type InputProps = TextInputProps & {
  placeholder?: string;
  style?: StyleProp<TextStyle>;
};

export function Input({ placeholder, style, ...props }: InputProps) {
  const { language, isRtl } = useLanguage();
  const rtlStyle = isRtl
    ? {
        fontFamily: localizeFontFamily(NexosFonts.body, language),
        textAlign: 'right' as const,
        writingDirection: 'rtl' as const,
        letterSpacing: 0,
      }
    : null;

  return (
    <TextInput
      placeholder={placeholder}
      placeholderTextColor={NexosTheme.onSurfaceVariant}
      selectionColor={NexosTheme.primary}
      style={[styles.input, rtlStyle, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.body,
    fontSize: 14,
    lineHeight: 21,
    backgroundColor: NexosTheme.surfaceContainer,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});
