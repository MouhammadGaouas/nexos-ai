import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { NexosFonts, NexosTheme } from '@/constants/nexos-theme';
import { useLanguage } from '@/i18n/LanguageProvider';
import { type TranslationKey } from '@/i18n/translations';
import { type TabName } from '@/types';

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

type TabItem = {
  name: TabName;
  labelKey: TranslationKey;
  icon: MaterialIconName;
};

const TABS: TabItem[] = [
  { name: 'Home', labelKey: 'tabs.home', icon: 'home' },
  { name: 'Chat', labelKey: 'tabs.chat', icon: 'chat-bubble' },
  { name: 'Memory', labelKey: 'tabs.memory', icon: 'auto-awesome' },
  { name: 'Settings', labelKey: 'tabs.settings', icon: 'settings' },
];

type TabBarProps = {
  activeTab: TabName;
  onTabPress: (tab: TabName) => void;
  style?: StyleProp<ViewStyle>;
  tabItemStyle?: ViewStyle;
  tabTextStyle?: TextStyle;
};

export function TabBar({ activeTab, onTabPress, style, tabItemStyle, tabTextStyle }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const { t, isRtl } = useLanguage();

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={[styles.container, style]}>
        {TABS.map(tab => {
          const active = activeTab === tab.name;
          const label = t(tab.labelKey);
          return (
            <Pressable
              key={tab.name}
              testID={`tab-${tab.name.toLowerCase()}`}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: active }}
              onPress={() => onTabPress(tab.name)}
              style={({ pressed }) => [
                styles.tabItem,
                active && styles.tabItemActive,
                pressed && !active && styles.tabItemPressed,
                tabItemStyle,
              ]}>
              <MaterialIcons
                name={tab.icon}
                size={18}
                color={active ? NexosTheme.primary : NexosTheme.onSurfaceVariant}
              />
              <AppText
                numberOfLines={1}
                style={[
                  styles.tabText,
                  isRtl && styles.tabTextRtl,
                  active && styles.tabTextActive,
                  tabTextStyle,
                ]}>
                {label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: NexosTheme.surface,
  },
  container: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surfaceContainer,
  },
  tabItem: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabItemActive: {
    backgroundColor: NexosTheme.primaryContainer,
    borderColor: NexosTheme.primary,
  },
  tabItemPressed: {
    opacity: 0.65,
  },
  tabText: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  tabTextRtl: {
    fontSize: 11,
  },
  tabTextActive: {
    color: NexosTheme.onPrimaryContainer,
  },
});
