import { StyleSheet, TextInput, type TextInputProps, type ViewStyle } from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';

type InputProps = TextInputProps & {
  placeholder?: string;
  style?: ViewStyle;
};

export function Input({ placeholder, style, ...props }: InputProps) {
  return (
    <TextInput
      placeholder={placeholder}
      placeholderTextColor={MouhTheme.mutedDim}
      style={[styles.input, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.medium,
    fontSize: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: MouhTheme.line,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
});
