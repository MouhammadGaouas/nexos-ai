import { type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { NexosFonts, NexosTheme } from '@/constants/nexos-theme';

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function PageHeader({ eyebrow, title, subtitle, right, style }: PageHeaderProps) {
  return (
    <View style={[styles.container, right ? styles.withRight : null, style]}>
      <View style={styles.textBlock}>
        {eyebrow ? <AppText style={styles.eyebrow}>{eyebrow}</AppText> : null}
        <AppText style={styles.title}>{title}</AppText>
        {subtitle ? <AppText style={styles.subtitle}>{subtitle}</AppText> : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  withRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  textBlock: {
    flex: 1,
    gap: 4,
  },
  right: {
    flexShrink: 0,
  },
  eyebrow: {
    color: NexosTheme.primary,
    fontFamily: NexosFonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  title: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.display,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.25,
  },
  subtitle: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
});
