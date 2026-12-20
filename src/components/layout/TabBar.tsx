import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ComponentProps } from 'react';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { type TabName } from '@/types';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

type TabItem = {
  name: TabName;
  label: string;
  icon: IoniconName;
  activeIcon: IoniconName;
};

const TABS: TabItem[] = [
  { name: 'Home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { name: 'Chat', label: 'Chat', icon: 'chatbubble-ellipses-outline', activeIcon: 'chatbubble-ellipses' },
  { name: 'Tasks', label: 'Tasks', icon: 'checkmark-circle-outline', activeIcon: 'checkmark-circle' },
  { name: 'Goals', label: 'Goals', icon: 'flag-outline', activeIcon: 'flag' },
  { name: 'Memory', label: 'Memory', icon: 'sparkles-outline', activeIcon: 'sparkles' },
  { name: 'Settings', label: 'Settings', icon: 'settings-outline', activeIcon: 'settings' },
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

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={[styles.container, style]}>
        <LinearGradient
          colors={['rgba(38, 24, 60, 0.94)', 'rgba(16, 10, 26, 0.97)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={['rgba(255, 255, 255, 0.10)', 'rgba(255, 255, 255, 0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.sheen}
        />
        {TABS.map(tab => {
          const active = activeTab === tab.name;
          return (
            <Pressable
              key={tab.name}
              testID={`tab-${tab.name.toLowerCase()}`}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: active }}
              onPress={() => onTabPress(tab.name)}
              style={[styles.tabItem, active && styles.tabItemActive, tabItemStyle]}>
              <Ionicons
                name={active ? tab.activeIcon : tab.icon}
                size={16}
                color={active ? MouhTheme.violetSoft : MouhTheme.mutedDim}
              />
              <Text numberOfLines={1} style={[styles.tabText, active && styles.tabTextActive, tabTextStyle]}>
                {tab.label}
              </Text>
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
    paddingTop: 6,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: MouhTheme.lineStrong,
    padding: 6,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 14,
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '48%',
  },
  tabItem: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 7,
    paddingHorizontal: 2,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabItemActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.22)',
    borderColor: 'rgba(196, 181, 253, 0.30)',
    shadowColor: '#8B5CF6',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  tabText: {
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.semibold,
    fontSize: 9,
    letterSpacing: 0,
  },
  tabTextActive: {
    color: MouhTheme.text,
  },
});
