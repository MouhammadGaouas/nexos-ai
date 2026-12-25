import { StyleSheet, View, ViewProps } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { NexosFonts, NexosTheme } from '@/constants/nexos-theme';

type EmptyProps = ViewProps & {
  text: string;
};

export function Empty({ text, style }: EmptyProps) {
  return (
    <View style={[styles.container, style]}>
      <AppText style={styles.text}>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  text: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
});
