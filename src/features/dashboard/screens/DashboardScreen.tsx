import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { NexosFonts, NexosTheme } from '@/constants/nexos-theme';
import { useLanguage } from '@/i18n/LanguageProvider';
import { type TranslationKey } from '@/i18n/translations';

type DashboardScreenProps = {
  onStartChat: () => void;
  onStartScenario: (prompt: string) => void;
};

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

const APP_ICON = require('../../../../assets/images/icon.png');

const SCENARIOS: {
  icon: MaterialIconName;
  titleKey: TranslationKey;
  subtitleKey: TranslationKey;
  prompt: string;
}[] = [
  {
    icon: 'work',
    titleKey: 'dashboard.scenarioInterviewTitle',
    subtitleKey: 'dashboard.scenarioInterviewSubtitle',
    prompt: "Let's do a job interview warm-up and practice my introduction.",
  },
  {
    icon: 'co-present',
    titleKey: 'dashboard.scenarioPresentationTitle',
    subtitleKey: 'dashboard.scenarioPresentationSubtitle',
    prompt: 'Help me practice opening a business presentation confidently.',
  },
  {
    icon: 'lightbulb',
    titleKey: 'dashboard.scenarioPitchTitle',
    subtitleKey: 'dashboard.scenarioPitchSubtitle',
    prompt: 'Help me practice pitching a new idea to my team or manager.',
  },
];

export function DashboardScreen({ onStartChat, onStartScenario }: DashboardScreenProps) {
  const { t, isRtl } = useLanguage();

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topBar}>
        <View style={styles.avatarRing}>
          <Image source={APP_ICON} style={styles.avatarImage} resizeMode="cover" />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('dashboard.quickActions')}
          style={({ pressed }) => [styles.flashButton, pressed && styles.pressed]}>
          <MaterialIcons name="bolt" size={20} color={NexosTheme.onSurfaceVariant} />
        </Pressable>
      </View>

      <View style={styles.heading}>
        <AppText style={styles.greeting}>{t('dashboard.greeting')}</AppText>
        <AppText style={styles.title}>{t('dashboard.title')}</AppText>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onStartChat}
        style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}>
        <AppText style={styles.ctaText}>{t('dashboard.startNow')}</AppText>
        <View style={styles.ctaIconBubble}>
          <MaterialIcons name="auto-awesome" size={20} color={NexosTheme.primary} />
        </View>
      </Pressable>

      <View style={styles.roleCard}>
        <View style={styles.roleHead}>
          <AppText style={styles.roleLabel}>{t('dashboard.rolePlay')}</AppText>
          <View style={styles.roleArrow}>
            <MaterialIcons
              name="arrow-outward"
              size={16}
              color={NexosTheme.onSurfaceVariant}
              style={isRtl ? styles.mirrored : undefined}
            />
          </View>
        </View>

        {SCENARIOS.map(scenario => {
          const title = t(scenario.titleKey);
          const subtitle = t(scenario.subtitleKey);
          return (
            <Pressable
              key={scenario.titleKey}
              accessibilityRole="button"
              accessibilityLabel={`${title}. ${subtitle}`}
              onPress={() => onStartScenario(scenario.prompt)}
              style={({ pressed }) => [styles.scenario, pressed && styles.scenarioPressed]}>
              <View style={styles.scenarioIcon}>
                <MaterialIcons name={scenario.icon} size={20} color={NexosTheme.primary} />
              </View>
              <View style={styles.scenarioBody}>
                <AppText style={styles.scenarioTitle}>{title}</AppText>
                <AppText style={styles.scenarioSubtitle}>{subtitle}</AppText>
              </View>
              <MaterialIcons
                name={isRtl ? 'chevron-left' : 'chevron-right'}
                size={20}
                color={NexosTheme.onSurfaceVariant}
              />
            </Pressable>
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onStartChat}
        style={({ pressed }) => [styles.extraRow, pressed && styles.pressed]}>
        <AppText style={styles.extraText}>{t('dashboard.extraPractice')}</AppText>
        <MaterialIcons
          name="arrow-outward"
          size={16}
          color={NexosTheme.onSurfaceVariant}
          style={isRtl ? styles.mirrored : undefined}
        />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  avatarRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.primaryContainer,
    borderWidth: 2,
    borderColor: NexosTheme.primary,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  flashButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.surfaceHigh,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
  },
  pressed: {
    opacity: 0.78,
  },
  heading: {
    marginTop: 24,
    gap: 4,
  },
  greeting: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 16,
    lineHeight: 24,
  },
  title: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.display,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.25,
  },
  cta: {
    marginTop: 24,
    height: 64,
    borderRadius: 9999,
    backgroundColor: NexosTheme.primary,
    paddingStart: 24,
    paddingEnd: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  ctaPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  ctaText: {
    color: NexosTheme.onPrimary,
    fontFamily: NexosFonts.display,
    fontSize: 16,
    lineHeight: 24,
  },
  ctaIconBubble: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.primaryContainer,
  },
  roleCard: {
    marginTop: 24,
    borderRadius: 24,
    backgroundColor: NexosTheme.surfaceContainer,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    overflow: 'hidden',
  },
  roleHead: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  roleLabel: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.semibold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  roleArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.surfaceHigh,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
  },
  scenario: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: NexosTheme.outlineVariant,
  },
  scenarioPressed: {
    backgroundColor: NexosTheme.surfaceHigh,
  },
  scenarioIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.primaryContainer,
  },
  scenarioBody: {
    flex: 1,
    gap: 4,
  },
  scenarioTitle: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.display,
    fontSize: 16,
    lineHeight: 24,
  },
  scenarioSubtitle: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  extraRow: {
    marginTop: 12,
    paddingHorizontal: 8,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  extraText: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.semibold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  mirrored: {
    transform: [{ scaleX: -1 }],
  },
});
