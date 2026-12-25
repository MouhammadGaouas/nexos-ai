import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { PageHeader } from '@/components/ui/PageHeader';
import {
  NexosArabicFonts,
  NexosFonts,
  NexosTheme,
} from '@/constants/nexos-theme';
import { ApiKeyPanel } from '@/features/chat/components/ApiKeyPanel';
import { ModelPickerSheet } from '@/features/chat/components/ModelPickerSheet';
import { useModelOptions } from '@/features/chat/hooks/useModelOptions';
import { useLanguage } from '@/i18n/LanguageProvider';
import { type Language } from '@/i18n/translations';
import { DEFAULT_OPENROUTER_MODEL, maskApiKey } from '@/services/ai/aiClient';
import { DEFAULT_GEMINI_MODEL } from '@/services/ai/geminiClient';
import { type AiProvider } from '@/types';
import { confirmDestructive } from '@/utils/confirm';

type SettingsScreenProps = {
  apiKey: string | null;
  selectedModel: string;
  provider?: AiProvider;
  onSaveApiKey: (key: string) => Promise<void>;
  onRemoveApiKey: () => Promise<void>;
  onSelectModel: (modelId: string) => void;
  onSelectProvider?: (provider: AiProvider) => void;
  onRunSetup?: () => void;
};

const PROVIDER_OPTIONS: AiProvider[] = ['openrouter', 'gemini'];

export function SettingsScreen({
  apiKey,
  selectedModel,
  provider = 'openrouter',
  onSaveApiKey,
  onRemoveApiKey,
  onSelectModel,
  onSelectProvider,
  onRunSetup,
}: SettingsScreenProps) {
  const { t, isRtl, language, setLanguage } = useLanguage();
  const isGemini = provider === 'gemini';
  const defaultModelId = isGemini ? DEFAULT_GEMINI_MODEL : DEFAULT_OPENROUTER_MODEL;
  const [editingKey, setEditingKey] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const {
    models,
    loading: modelsLoading,
    error: modelsError,
    reload: reloadModels,
  } = useModelOptions({ apiKey, provider });

  const defaultModelChoice = useMemo(
    () => ({
      id: defaultModelId,
      name: isGemini ? t('chat.geminiDefaultModelName') : t('chat.autoModelName'),
      subtitle: isGemini
        ? t('chat.geminiDefaultModelSubtitle')
        : t('chat.autoModelSubtitle'),
    }),
    [defaultModelId, isGemini, t]
  );

  const selectedModelName =
    selectedModel === defaultModelId
      ? defaultModelChoice.name
      : (models.find(model => model.id === selectedModel)?.name ?? selectedModel);
  const selectedModelSubtitle =
    selectedModel === defaultModelId ? defaultModelChoice.subtitle : selectedModel;

  const closePicker = () => {
    setPickerVisible(false);
  };

  const openPicker = () => {
    setPickerVisible(true);
    if (apiKey && models.length === 0 && !modelsLoading) {
      reloadModels().catch(() => {});
    }
  };

  const handleSaveKey = async (key: string) => {
    await onSaveApiKey(key);
    setEditingKey(false);
  };

  const handleRemoveKey = () => {
    confirmDestructive(
      {
        title: t('settings.confirmRemoveKeyTitle'),
        message: t('settings.confirmRemoveKeyMessage'),
        confirmLabel: t('settings.confirmRemoveKeyAction'),
      },
      () => {
        setEditingKey(false);
        setPickerVisible(false);
        onRemoveApiKey().catch(() => {});
      }
    );
  };

  const handleSelectProvider = (next: AiProvider) => {
    if (next === provider) return;
    setEditingKey(false);
    setPickerVisible(false);
    onSelectProvider?.(next);
  };

  const languageOptions: Language[] = isRtl ? ['ar', 'en'] : ['en', 'ar'];

  return (
    <>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <PageHeader
          eyebrow={t('settings.eyebrow')}
          title={t('settings.title')}
          subtitle={t('settings.subtitle')}
        />

        <View style={styles.section}>
          <AppText style={styles.sectionLabel}>{t('settings.languageSection')}</AppText>
          <View testID="settings-language-selector" style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.iconBadge}>
                <MaterialIcons name="translate" size={18} color={NexosTheme.primary} />
              </View>
              <View style={styles.headerText}>
                <AppText style={styles.cardTitle}>{t('settings.languageCardTitle')}</AppText>
                <AppText style={styles.cardSubtitle}>
                  {t('settings.languageCardSubtitle')}
                </AppText>
              </View>
            </View>
            <View style={styles.optionsRow}>
              {languageOptions.map(option => {
                const active = language === option;
                const isEnglish = option === 'en';
                return (
                  <Pressable
                    key={option}
                    testID={`settings-language-${option}`}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isEnglish
                        ? t('settings.selectEnglishA11y')
                        : t('settings.selectArabicA11y')
                    }
                    accessibilityState={{ selected: active }}
                    onPress={() => setLanguage(option)}
                    style={({ pressed }) => [
                      styles.optionButton,
                      active ? styles.optionButtonActive : styles.optionButtonInactive,
                      pressed && styles.pressed,
                    ]}>
                    <AppText
                      ltr={isEnglish}
                      style={[
                        styles.optionText,
                        !isEnglish && styles.arabicOptionText,
                        active ? styles.optionTextActive : styles.optionTextInactive,
                      ]}>
                      {isEnglish ? t('common.english') : t('common.arabic')}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <AppText style={styles.sectionLabel}>{t('settings.providerSection')}</AppText>
          <View testID="settings-provider-selector" style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.iconBadge}>
                <MaterialIcons name="swap-horiz" size={18} color={NexosTheme.primary} />
              </View>
              <View style={styles.headerText}>
                <AppText style={styles.cardTitle}>{t('settings.providerCardTitle')}</AppText>
                <AppText style={styles.cardSubtitle}>
                  {t('settings.providerCardSubtitle')}
                </AppText>
              </View>
            </View>
            <View style={styles.optionsRow}>
              {PROVIDER_OPTIONS.map(option => {
                const active = provider === option;
                return (
                  <Pressable
                    key={option}
                    testID={`settings-provider-${option}`}
                    accessibilityRole="button"
                    accessibilityLabel={
                      option === 'gemini'
                        ? t('settings.selectGeminiA11y')
                        : t('settings.selectOpenRouterA11y')
                    }
                    accessibilityState={{ selected: active }}
                    onPress={() => handleSelectProvider(option)}
                    style={({ pressed }) => [
                      styles.optionButton,
                      active ? styles.optionButtonActive : styles.optionButtonInactive,
                      pressed && styles.pressed,
                    ]}>
                    <AppText
                      ltr
                      style={[
                        styles.optionText,
                        active ? styles.optionTextActive : styles.optionTextInactive,
                      ]}>
                      {t(option === 'gemini' ? 'provider.gemini' : 'provider.openrouter')}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <AppText style={styles.sectionLabel}>
            {t(isGemini ? 'settings.geminiApiKeySection' : 'settings.apiKeySection')}
          </AppText>

          {apiKey && !editingKey ? (
            <View testID="settings-api-key-status" style={styles.statusCard}>
              <View style={styles.iconBadge}>
                <MaterialIcons name="key" size={18} color={NexosTheme.success} />
              </View>
              <View style={styles.statusText}>
                <AppText style={styles.statusTitle}>{t('settings.connected')}</AppText>
                <AppText
                  testID="settings-api-key-masked"
                  style={[styles.statusValue, styles.keyValue]}
                  numberOfLines={1}
                  ltr>
                  {maskApiKey(apiKey)}
                </AppText>
              </View>
              <Pressable
                testID="settings-api-key-change"
                accessibilityRole="button"
                accessibilityLabel={t('settings.changeKeyA11y')}
                onPress={() => setEditingKey(true)}
                style={({ pressed }) => [styles.changeButton, pressed && styles.changePressed]}>
                <AppText style={styles.changeText}>{t('settings.change')}</AppText>
              </Pressable>
              <Pressable
                testID="settings-api-key-remove"
                accessibilityRole="button"
                accessibilityLabel={t('settings.removeKeyA11y')}
                onPress={handleRemoveKey}
                hitSlop={6}
                style={({ pressed }) => [styles.roundButton, pressed && styles.pressed]}>
                <MaterialIcons name="delete" size={14} color={NexosTheme.onSurfaceVariant} />
              </Pressable>
            </View>
          ) : null}

          {!apiKey || editingKey ? (
            <ApiKeyPanel
              key={provider}
              provider={provider}
              onSave={handleSaveKey}
              onCancel={apiKey ? () => setEditingKey(false) : undefined}
            />
          ) : null}
        </View>

        {apiKey ? (
          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>{t('settings.modelSection')}</AppText>
            <Pressable
              testID="settings-model-picker"
              accessibilityRole="button"
              accessibilityLabel={t('settings.changeModelA11y', {
                model: selectedModelName,
              })}
              onPress={openPicker}
              style={({ pressed }) => [styles.statusCard, pressed && styles.cardPressed]}>
              <View style={styles.iconBadge}>
                <MaterialIcons name="auto-awesome" size={18} color={NexosTheme.primary} />
              </View>
              <View style={styles.statusText}>
                <AppText style={styles.statusTitle} numberOfLines={1}>
                  {selectedModelName}
                </AppText>
                <AppText
                  style={styles.statusValue}
                  numberOfLines={1}
                  ltr={selectedModel !== defaultModelId}>
                  {selectedModelSubtitle}
                </AppText>
              </View>
              <View style={styles.roundButton}>
                <MaterialIcons
                  name="keyboard-arrow-down"
                  size={16}
                  color={NexosTheme.onSurfaceVariant}
                />
              </View>
            </Pressable>
          </View>
        ) : null}

        {onRunSetup ? (
          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>{t('settings.setupSection')}</AppText>
            <Pressable
              testID="settings-run-setup"
              accessibilityRole="button"
              accessibilityLabel={t('settings.setupCardA11y')}
              onPress={onRunSetup}
              style={({ pressed }) => [styles.statusCard, pressed && styles.cardPressed]}>
              <View style={styles.iconBadge}>
                <MaterialIcons name="restart-alt" size={18} color={NexosTheme.primary} />
              </View>
              <View style={styles.statusText}>
                <AppText style={styles.statusTitle}>
                  {t('settings.setupCardTitle')}
                </AppText>
                <AppText style={styles.statusValue}>
                  {t('settings.setupCardSubtitle')}
                </AppText>
              </View>
              <MaterialIcons
                name={isRtl ? 'chevron-left' : 'chevron-right'}
                size={20}
                color={NexosTheme.onSurfaceVariant}
              />
            </Pressable>
          </View>
        ) : null}

        <View style={styles.noteCard}>
          <MaterialIcons name="verified-user" size={14} color={NexosTheme.onSurfaceVariant} />
          <AppText style={styles.noteText}>
            {t(isGemini ? 'settings.geminiNote' : 'settings.note')}
          </AppText>
        </View>
      </ScrollView>

      <ModelPickerSheet
        visible={pickerVisible}
        provider={provider}
        apiKey={apiKey}
        selectedModel={selectedModel}
        models={models}
        loading={modelsLoading}
        error={modelsError}
        onRetry={() => reloadModels().catch(() => {})}
        onSelectModel={onSelectModel}
        onClose={closePicker}
      />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 16,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: NexosTheme.surfaceContainer,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    borderRadius: 24,
    padding: 12,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.primaryContainer,
    flexShrink: 0,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.display,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  cardSubtitle: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  optionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  optionButtonActive: {
    backgroundColor: NexosTheme.primaryContainer,
    borderColor: NexosTheme.primary,
  },
  optionButtonInactive: {
    backgroundColor: NexosTheme.surfaceHigh,
    borderColor: NexosTheme.outlineVariant,
  },
  optionText: {
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  optionTextActive: {
    color: NexosTheme.onSurface,
  },
  optionTextInactive: {
    color: NexosTheme.onSurfaceVariant,
  },
  arabicOptionText: {
    fontFamily: NexosArabicFonts.medium,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surfaceContainer,
  },
  statusText: {
    flex: 1,
    minWidth: 0,
  },
  statusTitle: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.display,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  statusValue: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  keyValue: {
    fontFamily: NexosFonts.monoMedium,
    fontSize: 12,
    lineHeight: 18,
    letterSpacing: 0,
  },
  changeButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  changePressed: {
    backgroundColor: NexosTheme.surfaceHigh,
  },
  changeText: {
    color: NexosTheme.primary,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  roundButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.surfaceHigh,
    flexShrink: 0,
  },
  cardPressed: {
    backgroundColor: NexosTheme.surfaceHigh,
  },
  pressed: {
    opacity: 0.75,
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surfaceLow,
  },
  noteText: {
    flex: 1,
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
});
