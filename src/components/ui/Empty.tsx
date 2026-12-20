import { StyleSheet, Text, View, ViewProps } from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';

type EmptyProps = ViewProps & {
  text: string;
};

export function Empty({ text, style }: EmptyProps) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 24,
    paddingHorizontal: 16,
  },
  text: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.medium,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});
