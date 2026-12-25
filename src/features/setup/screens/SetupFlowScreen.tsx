import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  Easing,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import {
  NexosArabicFonts,
  NexosFonts,
  NexosTheme,
} from '@/constants/nexos-theme';
import { ApiKeyPanel } from '@/features/chat/components/ApiKeyPanel';
import { useLanguage } from '@/i18n/LanguageProvider';
import { type Language } from '@/i18n/translations';
import { type AiProvider } from '@/types';

type SetupFlowScreenProps = {
  provider: AiProvider;
  apiKey: string | null;
  onSelectProvider: (provider: AiProvider) => void;
  onSaveApiKey: (key: string) => Promise<void>;
  onFinish: () => void | Promise<void>;
  onClose?: () => void;
};

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

const STEP_COUNT = 5;
const WELCOME = 0;
const LANGUAGE = 1;
const PROVIDER = 2;
const API_KEY = 3;
const DONE = 4;

const LOGO = require('../../../../assets/images/splash-icon.png');

export function SetupFlowScreen({
  provider,
  apiKey,
  onSelectProvider,
  onSaveApiKey,
  onFinish,
  onClose,
}: SetupFlowScreenProps) {
  const insets = useSafeAreaInsets();
  const { t, isRtl, language, setLanguage } = useLanguage();
  const [step, setStep] = useState(WELCOME);
  const [finishing, setFinishing] = useState(false);

  const contentX = useSharedValue(0);
  const contentOpacity = useSharedValue(0);
  const prevStep = useRef(step);

  useEffect(() => {
    const delta = step - prevStep.current;
    prevStep.current = step;
    const direction = delta === 0 ? 0 : delta > 0 ? 1 : -1;
    contentX.value = direction * (isRtl ? -1 : 1) * 32;
    contentOpacity.value = 0;
    contentX.value = withTiming(0, {
      duration: 320,
      easing: Easing.out(Easing.cubic),
    });
    contentOpacity.value = withTiming(1, {
      duration: 260,
      easing: Easing.out(Easing.quad),
    });
  }, [step, isRtl, contentX, contentOpacity]);

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateX: contentX.value }],
  }));

  const goTo = useCallback((next: number) => {
    setStep(current => {
      if (next === current || next < 0 || next >= STEP_COUNT) return current;
      return next;
    });
  }, []);

  const handleSaveKey = useCallback(
    async (key: string) => {
      await onSaveApiKey(key);
      goTo(DONE);
    },
    [goTo, onSaveApiKey]
  );

  const finish = useCallback(async () => {
    if (finishing) return;
    setFinishing(true);
    try {
      await onFinish();
    } finally {
      setFinishing(false);
    }
  }, [finishing, onFinish]);

  const canGoBack = step > WELCOME && step < DONE;
  const providerName = t(provider === 'gemini' ? 'provider.gemini' : 'provider.openrouter');

  const languageOptions: {
    value: Language;
    title: string;
    subtitle: string;
    icon: MaterialIconName;
    ltr: boolean;
  }[] = [
    {
      value: 'en',
      title: t('common.english'),
      subtitle: t('setup.languageEnglishDesc'),
      icon: 'translate',
      ltr: true,
    },
    {
      value: 'ar',
      title: t('common.arabic'),
      subtitle: t('setup.languageArabicDesc'),
      icon: 'language',
      ltr: false,
    },
  ];

  const providerOptions: {
    value: AiProvider;
    title: string;
    subtitle: string;
    icon: MaterialIconName;
  }[] = [
    {
      value: 'openrouter',
      title: t('provider.openrouter'),
      subtitle: t('setup.providerOpenRouterDesc'),
      icon: 'hub',
    },
    {
      value: 'gemini',
      title: t('provider.gemini'),
      subtitle: t('setup.providerGeminiDesc'),
      icon: 'auto-awesome',
    },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View
        style={[
          styles.shell,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 },
        ]}>
        <View style={styles.topBar}>
          <View style={styles.topSlot}>
            {canGoBack ? (
              <Pressable
                testID="setup-back"
                accessibilityRole="button"
                accessibilityLabel={t('setup.backA11y')}
                onPress={() => goTo(step - 1)}
                hitSlop={8}
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
                <MaterialIcons
                  name={isRtl ? 'arrow-forward' : 'arrow-back'}
                  size={20}
                  color={NexosTheme.onSurfaceVariant}
                />
              </Pressable>
            ) : null}
          </View>

          <StepDots
            step={step}
            total={STEP_COUNT}
            label={t('setup.progressA11y', {
              step: step + 1,
              total: STEP_COUNT,
            })}
          />

          <View style={[styles.topSlot, styles.topSlotEnd]}>
            {onClose ? (
              <Pressable
                testID="setup-close"
                accessibilityRole="button"
                accessibilityLabel={t('setup.closeA11y')}
                onPress={onClose}
                hitSlop={8}
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
                <MaterialIcons
                  name="close"
                  size={20}
                  color={NexosTheme.onSurfaceVariant}
                />
              </Pressable>
            ) : null}
          </View>
        </View>

        <Animated.View style={[styles.content, contentStyle]}>
          {step === WELCOME ? (
            <ScrollView
              contentContainerStyle={[styles.scrollContent, styles.centered]}
              showsVerticalScrollIndicator={false}>
              <View style={styles.hero}>
                <GlowBackdrop />
                <Image source={LOGO} style={styles.logo} resizeMode="contain" />
              </View>
              <View style={styles.headerBlock}>
                <AppText style={styles.eyebrow}>{t('setup.eyebrowWelcome')}</AppText>
                <AppText style={styles.title}>{t('setup.welcomeTitle')}</AppText>
                <AppText style={styles.subtitle}>{t('setup.welcomeSubtitle')}</AppText>
              </View>
              <PrimaryButton
                testID="setup-get-started"
                label={t('setup.getStarted')}
                onPress={() => goTo(LANGUAGE)}
              />
            </ScrollView>
          ) : null}

          {step === LANGUAGE ? (
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}>
              <View style={styles.headerBlock}>
                <AppText style={styles.eyebrow}>{t('setup.languageEyebrow')}</AppText>
                <AppText style={styles.title}>{t('setup.languageTitle')}</AppText>
                <AppText style={styles.subtitle}>{t('setup.languageSubtitle')}</AppText>
              </View>
              <View style={styles.options}>
                {languageOptions.map(option => (
                  <ChoiceCard
                    key={option.value}
                    testID={`setup-language-${option.value}`}
                    title={option.title}
                    subtitle={option.subtitle}
                    icon={option.icon}
                    ltr={option.ltr}
                    selected={language === option.value}
                    onPress={() => setLanguage(option.value)}
                  />
                ))}
              </View>
              <View style={styles.footer}>
                <PrimaryButton
                  testID="setup-language-continue"
                  label={t('setup.continue')}
                  onPress={() => goTo(PROVIDER)}
                />
              </View>
            </ScrollView>
          ) : null}

          {step === PROVIDER ? (
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}>
              <View style={styles.headerBlock}>
                <AppText style={styles.eyebrow}>{t('setup.providerEyebrow')}</AppText>
                <AppText style={styles.title}>{t('setup.providerTitle')}</AppText>
                <AppText style={styles.subtitle}>{t('setup.providerSubtitle')}</AppText>
              </View>
              <View style={styles.options}>
                {providerOptions.map(option => (
                  <ChoiceCard
                    key={option.value}
                    testID={`setup-provider-${option.value}`}
                    title={option.title}
                    subtitle={option.subtitle}
                    icon={option.icon}
                    ltr
                    selected={provider === option.value}
                    onPress={() => onSelectProvider(option.value)}
                  />
                ))}
              </View>
              <View style={styles.footer}>
                <PrimaryButton
                  testID="setup-provider-continue"
                  label={t('setup.continue')}
                  onPress={() => goTo(API_KEY)}
                />
              </View>
            </ScrollView>
          ) : null}

          {step === API_KEY ? (
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled">
              <View style={styles.headerBlock}>
                <AppText style={styles.eyebrow}>{t('setup.apiKeyEyebrow')}</AppText>
                <AppText style={styles.title}>{t('setup.apiKeyTitle')}</AppText>
                <AppText style={styles.subtitle}>{t('setup.apiKeySubtitle')}</AppText>
              </View>
              <ApiKeyPanel
                key={provider}
                provider={provider}
                onSave={handleSaveKey}
              />
              <View style={styles.footer}>
                <GhostButton
                  testID="setup-skip-key"
                  label={t('setup.skipForNow')}
                  onPress={() => goTo(DONE)}
                />
              </View>
            </ScrollView>
          ) : null}

          {step === DONE ? (
            <ScrollView
              contentContainerStyle={[styles.scrollContent, styles.centered]}
              showsVerticalScrollIndicator={false}>
              <DoneBadge />
              <View style={styles.headerBlock}>
                <AppText style={styles.eyebrow}>{t('setup.doneEyebrow')}</AppText>
                <AppText style={styles.title}>{t('setup.doneTitle')}</AppText>
                <AppText style={styles.subtitle}>
                  {apiKey
                    ? t('setup.doneSubtitleWithKey', { provider: providerName })
                    : t('setup.doneSubtitleNoKey')}
                </AppText>
              </View>
              <PrimaryButton
                testID="setup-finish"
                label={t(onClose ? 'setup.finish' : 'setup.startChatting')}
                onPress={finish}
                disabled={finishing}
              />
            </ScrollView>
          ) : null}
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
}

function StepDots({
  step,
  total,
  label,
}: {
  step: number;
  total: number;
  label: string;
}) {
  return (
    <View accessibilityLabel={label} style={styles.dotsRow}>
      {Array.from({ length: total }, (_, index) => (
        <Dot key={index} active={index === step} />
      ))}
    </View>
  );
}

function Dot({ active }: { active: boolean }) {
  const progress = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(active ? 1 : 0, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
  }, [active, progress]);

  const style = useAnimatedStyle(() => ({
    width: interpolate(progress.value, [0, 1], [8, 28]),
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [NexosTheme.outlineVariant, NexosTheme.primary]
    ),
  }));

  return <Animated.View style={[styles.dot, style]} />;
}

function GlowBackdrop() {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [pulse]);

  const outerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0.25, 0.6]),
    transform: [{ scale: interpolate(pulse.value, [0, 1], [0.92, 1.14]) }],
  }));

  const innerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0.5, 0.95]),
    transform: [{ scale: interpolate(pulse.value, [0, 1], [1.04, 0.94]) }],
  }));

  return (
    <View pointerEvents="none" style={styles.glowWrap}>
      <Animated.View style={[styles.glowOuter, outerStyle]} />
      <Animated.View style={[styles.glowInner, innerStyle]} />
    </View>
  );
}

function DoneBadge() {
  const enter = useSharedValue(0);

  useEffect(() => {
    enter.value = withSpring(1, { damping: 12, stiffness: 140, mass: 0.9 });
  }, [enter]);

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: Math.min(enter.value, 1),
    transform: [{ scale: interpolate(enter.value, [0, 1], [0.4, 1]) }],
  }));

  return (
    <View style={styles.hero}>
      <GlowBackdrop />
      <Animated.View style={[styles.doneBadge, badgeStyle]}>
        <MaterialIcons name="check" size={44} color={NexosTheme.onPrimary} />
      </Animated.View>
    </View>
  );
}

function ChoiceCard({
  title,
  subtitle,
  icon,
  selected,
  onPress,
  testID,
  ltr = false,
}: {
  title: string;
  subtitle: string;
  icon: MaterialIconName;
  selected: boolean;
  onPress: () => void;
  testID?: string;
  ltr?: boolean;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choiceCard,
        selected && styles.choiceCardSelected,
        pressed && styles.pressed,
      ]}>
      <View style={[styles.choiceIcon, selected && styles.choiceIconSelected]}>
        <MaterialIcons
          name={icon}
          size={20}
          color={selected ? NexosTheme.primary : NexosTheme.onSurfaceVariant}
        />
      </View>
      <View style={styles.choiceBody}>
        <AppText
          ltr={ltr}
          style={[
            styles.choiceTitle,
            !ltr && styles.arabicChoiceTitle,
            selected && styles.choiceTitleSelected,
          ]}>
          {title}
        </AppText>
        <AppText ltr={ltr} style={styles.choiceSubtitle}>
          {subtitle}
        </AppText>
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? (
          <MaterialIcons name="check" size={14} color={NexosTheme.onPrimary} />
        ) : null}
      </View>
    </Pressable>
  );
}

function PrimaryButton({
  label,
  onPress,
  testID,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  testID?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        disabled && styles.disabled,
        pressed && !disabled && styles.primaryPressed,
      ]}>
      <AppText style={styles.primaryText}>{label}</AppText>
    </Pressable>
  );
}

function GhostButton({
  label,
  onPress,
  testID,
}: {
  label: string;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.ghostButton, pressed && styles.pressed]}>
      <AppText style={styles.ghostText}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: NexosTheme.surface,
  },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 44,
  },
  topSlot: {
    width: 40,
    alignItems: 'flex-start',
  },
  topSlotEnd: {
    alignItems: 'flex-end',
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.surfaceContainer,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
  },
  dotsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 20,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  hero: {
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowWrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowOuter: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(139, 141, 255, 0.18)',
  },
  glowInner: {
    position: 'absolute',
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: 'rgba(139, 141, 255, 0.24)',
  },
  logo: {
    width: 112,
    height: 112,
  },
  doneBadge: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.primary,
  },
  headerBlock: {
    alignItems: 'center',
    gap: 8,
  },
  eyebrow: {
    color: NexosTheme.primary,
    fontFamily: NexosFonts.medium,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  title: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  subtitle: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 14,
    lineHeight: 21,
    letterSpacing: 0.2,
    textAlign: 'center',
    maxWidth: 320,
  },
  options: {
    gap: 12,
  },
  choiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surfaceContainer,
  },
  choiceCardSelected: {
    borderColor: NexosTheme.primary,
    backgroundColor: NexosTheme.primaryContainer,
  },
  choiceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.surfaceHigh,
    flexShrink: 0,
  },
  choiceIconSelected: {
    backgroundColor: 'rgba(139, 141, 255, 0.2)',
  },
  choiceBody: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  choiceTitle: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.semibold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  arabicChoiceTitle: {
    fontFamily: NexosArabicFonts.semibold,
  },
  choiceTitleSelected: {
    color: NexosTheme.onPrimaryContainer,
  },
  choiceSubtitle: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 12,
    lineHeight: 17,
    letterSpacing: 0.2,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: NexosTheme.outline,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioSelected: {
    borderColor: NexosTheme.primary,
    backgroundColor: NexosTheme.primary,
  },
  footer: {
    marginTop: 'auto',
    gap: 10,
  },
  primaryButton: {
    height: 52,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.primary,
    paddingHorizontal: 24,
    minWidth: 200,
    alignSelf: 'stretch',
  },
  primaryPressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },
  primaryText: {
    color: NexosTheme.onPrimary,
    fontFamily: NexosFonts.semibold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.2,
  },
  ghostButton: {
    height: 48,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surfaceContainer,
    paddingHorizontal: 24,
  },
  ghostText: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.2,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.8,
  },
});
