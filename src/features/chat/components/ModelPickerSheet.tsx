import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Input } from '@/components/ui/Input';
import { NexosFonts, NexosTheme } from '@/constants/nexos-theme';
import { useLanguage } from '@/i18n/LanguageProvider';
import { DEFAULT_OPENROUTER_MODEL } from '@/services/ai/aiClient';
import { DEFAULT_GEMINI_MODEL } from '@/services/ai/geminiClient';
import { type ModelOption } from '@/services/ai/models';
import { type AiProvider } from '@/types';

type ModelChoice = ModelOption & {
  subtitle: string;
};

type ModelPickerSheetProps = {
  visible: boolean;
  provider: AiProvider;
  apiKey: string | null;
  selectedModel: string;
  models: ModelOption[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectModel: (modelId: string) => void;
  onClose: () => void;
  testIDPrefix?: string;
};

export function ModelPickerSheet({
  visible,
  provider,
  apiKey,
  selectedModel,
  models,
  loading,
  error,
  onRetry,
  onSelectModel,
  onClose,
  testIDPrefix = 'settings-model',
}: ModelPickerSheetProps) {
  const insets = useSafeAreaInsets();
  const { t, isRtl } = useLanguage();
  const isGemini = provider === 'gemini';
  const defaultModelId = isGemini ? DEFAULT_GEMINI_MODEL : DEFAULT_OPENROUTER_MODEL;
  const [query, setQuery] = useState('');

  const defaultModelChoice = useMemo<ModelChoice>(
    () => ({
      id: defaultModelId,
      name: isGemini ? t('chat.geminiDefaultModelName') : t('chat.autoModelName'),
      subtitle: isGemini
        ? t('chat.geminiDefaultModelSubtitle')
        : t('chat.autoModelSubtitle'),
    }),
    [defaultModelId, isGemini, t]
  );

  const modelChoices = useMemo<ModelChoice[]>(
    () => [defaultModelChoice, ...models.map(model => ({ ...model, subtitle: model.id }))],
    [defaultModelChoice, models]
  );

  const normalizedQuery = query.trim().toLowerCase();
  const filteredChoices = useMemo(() => {
    if (!normalizedQuery) return modelChoices;
    return modelChoices.filter(
      choice =>
        choice.name.toLowerCase().includes(normalizedQuery) ||
        choice.id.toLowerCase().includes(normalizedQuery)
    );
  }, [modelChoices, normalizedQuery]);

  const closePicker = () => {
    setQuery('');
    onClose();
  };

  const handleSelectModel = (modelId: string) => {
    onSelectModel(modelId);
    closePicker();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onShow={() => setQuery('')}
      onRequestClose={closePicker}>
      <View style={[styles.modalRoot, { direction: isRtl ? 'rtl' : 'ltr' }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('settings.closePickerA11y')}
          onPress={closePicker}
          style={styles.modalBackdrop}
        />
        <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 24) }]}>
          <View style={styles.modalHandle} />
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleWrap}>
              <AppText style={styles.modalTitle}>{t('settings.modalTitle')}</AppText>
              <AppText style={styles.modalSubtitle}>
                {t(isGemini ? 'settings.geminiModalSubtitle' : 'settings.modalSubtitle')}
              </AppText>
            </View>
            <Pressable
              testID={`${testIDPrefix}-close`}
              accessibilityRole="button"
              accessibilityLabel={t('settings.closePickerA11y')}
              onPress={closePicker}
              hitSlop={6}
              style={({ pressed }) => [styles.modalCloseButton, pressed && styles.pressed]}>
              <MaterialIcons name="close" size={18} color={NexosTheme.onSurfaceVariant} />
            </Pressable>
          </View>

          <Input
            testID={`${testIDPrefix}-search`}
            value={query}
            onChangeText={setQuery}
            placeholder={t(
              isGemini ? 'settings.geminiSearchPlaceholder' : 'settings.searchPlaceholder'
            )}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.searchInput}
          />

          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={NexosTheme.primary} />
              <AppText style={styles.loadingText}>
                {t(isGemini ? 'settings.geminiLoadingModels' : 'settings.loadingModels')}
              </AppText>
            </View>
          ) : null}

          {error ? (
            <View
              testID={`${testIDPrefix}s-error`}
              accessibilityRole="alert"
              style={styles.errorBox}>
              <MaterialIcons name="error-outline" size={16} color={NexosTheme.error} />
              <AppText style={styles.errorText}>{error}</AppText>
              <Pressable
                testID={`${testIDPrefix}s-retry`}
                accessibilityRole="button"
                accessibilityLabel={t('settings.retryModelsA11y')}
                onPress={onRetry}
                style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
                <AppText style={styles.retryText}>{t('common.retry')}</AppText>
              </Pressable>
            </View>
          ) : null}

          <FlatList
            testID={`${testIDPrefix}-list`}
            data={filteredChoices}
            keyExtractor={item => item.id}
            style={styles.modelList}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.modelListContent}
            ListEmptyComponent={
              !loading && !error ? (
                <AppText style={styles.emptyModelsText}>
                  {query.trim()
                    ? t(isGemini ? 'settings.geminiNoMatch' : 'settings.noMatch')
                    : t(isGemini ? 'settings.geminiNoModels' : 'settings.noModels')}
                </AppText>
              ) : undefined
            }
            renderItem={({ item }) => {
              const active = item.id === selectedModel;
              const isAuto = item.id === defaultModelId;
              return (
                <Pressable
                  testID={`${testIDPrefix}-option-${item.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={item.name}
                  accessibilityState={{ selected: active }}
                  onPress={() => handleSelectModel(item.id)}
                  style={({ pressed }) => [
                    styles.modelOption,
                    active ? styles.modelOptionActive : styles.modelOptionInactive,
                    pressed && styles.pressed,
                  ]}>
                  <View style={styles.modelOptionIcon}>
                    <MaterialIcons
                      name={isAuto ? 'auto-awesome' : 'memory'}
                      size={16}
                      color={active ? NexosTheme.primary : NexosTheme.onSurfaceVariant}
                    />
                  </View>
                  <View style={styles.modelOptionText}>
                    <AppText style={styles.modelOptionName} numberOfLines={1}>
                      {item.name}
                    </AppText>
                    <AppText style={styles.modelOptionId} numberOfLines={1} ltr={!isAuto}>
                      {item.subtitle}
                    </AppText>
                  </View>
                  {active ? (
                    <MaterialIcons name="check-circle" size={16} color={NexosTheme.primary} />
                  ) : null}
                </Pressable>
              );
            }}
          />

          <AppText style={styles.modalHint}>
            {!apiKey
              ? t('settings.noKeyHint')
              : t(isGemini ? 'settings.geminiModalHint' : 'settings.modalHint')}
          </AppText>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(13, 14, 20, 0.82)',
  },
  modalSheet: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
    height: '78%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surfaceContainer,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  modalHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 9999,
    backgroundColor: NexosTheme.outline,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalTitleWrap: {
    flex: 1,
    minWidth: 0,
  },
  modalTitle: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.display,
    fontSize: 20,
    lineHeight: 28,
  },
  modalSubtitle: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.surfaceHigh,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    flexShrink: 0,
  },
  searchInput: {
    backgroundColor: NexosTheme.surfaceLow,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  loadingText: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 136, 135, 0.45)',
    backgroundColor: NexosTheme.surfaceLow,
  },
  errorText: {
    flex: 1,
    color: NexosTheme.error,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  retryButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: NexosTheme.primary,
    backgroundColor: NexosTheme.primaryContainer,
  },
  retryText: {
    color: NexosTheme.primary,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  modelList: {
    flex: 1,
  },
  modelListContent: {
    gap: 4,
    paddingBottom: 4,
  },
  modelOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  modelOptionActive: {
    backgroundColor: NexosTheme.primaryContainer,
    borderColor: NexosTheme.primary,
  },
  modelOptionInactive: {
    backgroundColor: NexosTheme.surfaceLow,
    borderColor: NexosTheme.outlineVariant,
  },
  modelOptionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.surfaceContainer,
    flexShrink: 0,
  },
  modelOptionText: {
    flex: 1,
    minWidth: 0,
  },
  modelOptionName: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.display,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  modelOptionId: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.monoMedium,
    fontSize: 12,
    lineHeight: 18,
  },
  emptyModelsText: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    paddingVertical: 18,
  },
  modalHint: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    textAlign: 'center',
    paddingTop: 4,
  },
  pressed: {
    opacity: 0.75,
  },
});
