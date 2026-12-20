import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Input } from '@/components/ui/Input';
import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { ApiKeyPanel } from '@/features/chat/components/ApiKeyPanel';
import { DEFAULT_OPENROUTER_MODEL, maskApiKey } from '@/services/ai/aiClient';
import { fetchFreeModels, type OpenRouterModelOption } from '@/services/ai/models';
import { confirmDestructive } from '@/utils/confirm';

type SettingsScreenProps = {
  apiKey: string | null;
  selectedModel: string;
  onSaveApiKey: (key: string) => Promise<void>;
  onRemoveApiKey: () => Promise<void>;
  onSelectModel: (modelId: string) => void;
};

type ModelChoice = OpenRouterModelOption & {
  subtitle: string;
};

const AUTO_MODEL_CHOICE: ModelChoice = {
  id: DEFAULT_OPENROUTER_MODEL,
  name: 'Auto (Free router)',
  subtitle: 'Picks an available free model automatically',
};

export function SettingsScreen({
  apiKey,
  selectedModel,
  onSaveApiKey,
  onRemoveApiKey,
  onSelectModel,
}: SettingsScreenProps) {
  const insets = useSafeAreaInsets();
  const requestIdRef = useRef(0);
  const [editingKey, setEditingKey] = useState(false);
  const [models, setModels] = useState<OpenRouterModelOption[]>([]);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [modelQuery, setModelQuery] = useState('');

  const loadModels = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    if (!apiKey) {
      setModels([]);
      setModelsError(null);
      setModelsLoading(false);
      return;
    }
    setModelsLoading(true);
    setModelsError(null);
    try {
      const freeModels = await fetchFreeModels(apiKey);
      if (requestIdRef.current === requestId) setModels(freeModels);
    } catch (error) {
      if (requestIdRef.current === requestId) {
        setModelsError(
          error instanceof Error
            ? error.message
            : 'Couldn\u2019t load free models. Please try again.'
        );
      }
    } finally {
      if (requestIdRef.current === requestId) setModelsLoading(false);
    }
  }, [apiKey]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadModels().catch(() => {});
    }, 0);
    return () => {
      clearTimeout(timer);
      requestIdRef.current += 1;
    };
  }, [loadModels]);

  const modelChoices = useMemo<ModelChoice[]>(
    () => [AUTO_MODEL_CHOICE, ...models.map(model => ({ ...model, subtitle: model.id }))],
    [models]
  );

  const query = modelQuery.trim().toLowerCase();
  const filteredChoices = useMemo(() => {
    if (!query) return modelChoices;
    return modelChoices.filter(
      choice =>
        choice.name.toLowerCase().includes(query) || choice.id.toLowerCase().includes(query)
    );
  }, [modelChoices, query]);

  const selectedModelName =
    selectedModel === DEFAULT_OPENROUTER_MODEL
      ? AUTO_MODEL_CHOICE.name
      : (models.find(model => model.id === selectedModel)?.name ?? selectedModel);
  const selectedModelSubtitle =
    selectedModel === DEFAULT_OPENROUTER_MODEL ? AUTO_MODEL_CHOICE.subtitle : selectedModel;

  const closePicker = () => {
    setPickerVisible(false);
    setModelQuery('');
  };

  const openPicker = () => {
    setModelQuery('');
    setPickerVisible(true);
    if (apiKey && models.length === 0 && !modelsLoading) {
      loadModels().catch(() => {});
    }
  };

  const handleSelectModel = (modelId: string) => {
    onSelectModel(modelId);
    closePicker();
  };

  const handleSaveKey = async (key: string) => {
    await onSaveApiKey(key);
    setEditingKey(false);
  };

  const handleRemoveKey = () => {
    confirmDestructive(
      {
        title: 'Remove API key?',
        message: 'You will need to add a key again before chatting with Mouh AI.',
        confirmLabel: 'Remove',
      },
      () => {
        setEditingKey(false);
        setPickerVisible(false);
        setModelQuery('');
        onRemoveApiKey().catch(() => {});
      }
    );
  };

  return (
    <>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>PREFERENCES</Text>
          <Text style={styles.h1}>Settings.</Text>
          <Text style={styles.sub}>Manage how Mouh AI connects.</Text>
        </View>

        <Text style={styles.sectionLabel}>OPENROUTER API KEY</Text>

        {apiKey && !editingKey ? (
          <View testID="settings-api-key-status" style={styles.statusCard}>
            <View style={styles.statusIcon}>
              <Ionicons name="key-outline" size={18} color={MouhTheme.green} />
            </View>
            <View style={styles.statusText}>
              <Text style={styles.statusTitle}>Connected</Text>
              <Text testID="settings-api-key-masked" style={styles.statusValue} numberOfLines={1}>
                {maskApiKey(apiKey)}
              </Text>
            </View>
            <Pressable
              testID="settings-api-key-change"
              accessibilityRole="button"
              accessibilityLabel="Change API key"
              onPress={() => setEditingKey(true)}
              style={({ pressed }) => [styles.changeButton, pressed && styles.pressed]}>
              <Text style={styles.changeText}>Change</Text>
            </Pressable>
            <Pressable
              testID="settings-api-key-remove"
              accessibilityRole="button"
              accessibilityLabel="Remove API key"
              onPress={handleRemoveKey}
              style={({ pressed }) => [styles.removeButton, pressed && styles.pressed]}>
              <Ionicons name="trash-outline" size={15} color={MouhTheme.muted} />
            </Pressable>
          </View>
        ) : null}

        {!apiKey || editingKey ? (
          <ApiKeyPanel
            onSave={handleSaveKey}
            onCancel={apiKey ? () => setEditingKey(false) : undefined}
          />
        ) : null}

        {apiKey ? (
          <>
            <Text style={styles.sectionLabel}>CHAT MODEL</Text>
            <Pressable
              testID="settings-model-picker"
              accessibilityRole="button"
              accessibilityLabel={`Change chat model, currently ${selectedModelName}`}
              onPress={openPicker}
              style={({ pressed }) => [styles.statusCard, pressed && styles.pressed]}>
              <View style={[styles.statusIcon, styles.modelIcon]}>
                <Ionicons name="sparkles-outline" size={18} color={MouhTheme.violetSoft} />
              </View>
              <View style={styles.statusText}>
                <Text style={styles.statusTitle} numberOfLines={1}>
                  {selectedModelName}
                </Text>
                <Text style={styles.statusValue} numberOfLines={1}>
                  {selectedModelSubtitle}
                </Text>
              </View>
              <View style={styles.chevronButton}>
                <Ionicons name="chevron-down-outline" size={17} color={MouhTheme.muted} />
              </View>
            </Pressable>
          </>
        ) : null}

        <View style={styles.noteCard}>
          <Ionicons name="shield-checkmark-outline" size={14} color={MouhTheme.mutedDim} />
          <Text style={styles.noteText}>
            Your key stays on this device. Chat requests go directly from the app to OpenRouter.
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={pickerVisible}
        transparent
        animationType="slide"
        onRequestClose={closePicker}>
        <View style={styles.modalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close model picker"
            onPress={closePicker}
            style={styles.modalBackdrop}
          />
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 14) }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleWrap}>
                <Text style={styles.modalTitle}>Choose a model</Text>
                <Text style={styles.modalSubtitle}>Live free models from OpenRouter</Text>
              </View>
              <Pressable
                testID="settings-model-close"
                accessibilityRole="button"
                accessibilityLabel="Close model picker"
                onPress={closePicker}
                style={({ pressed }) => [styles.modalCloseButton, pressed && styles.pressed]}>
                <Ionicons name="close" size={20} color={MouhTheme.muted} />
              </Pressable>
            </View>

            <Input
              testID="settings-model-search"
              value={modelQuery}
              onChangeText={setModelQuery}
              placeholder="Search free models..."
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.searchInput}
            />

            {modelsLoading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={MouhTheme.violetSoft} />
                <Text style={styles.loadingText}>Loading free models…</Text>
              </View>
            ) : null}

            {modelsError ? (
              <View testID="settings-models-error" accessibilityRole="alert" style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={15} color="#FCA5A5" />
                <Text style={styles.errorText}>{modelsError}</Text>
                <Pressable
                  testID="settings-models-retry"
                  accessibilityRole="button"
                  accessibilityLabel="Retry loading models"
                  onPress={() => loadModels().catch(() => {})}
                  style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              </View>
            ) : null}

            <FlatList
              testID="settings-model-list"
              data={filteredChoices}
              keyExtractor={item => item.id}
              style={styles.modelList}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modelListContent}
              ListEmptyComponent={
                !modelsLoading && !modelsError ? (
                  <Text style={styles.emptyModelsText}>
                    {modelQuery.trim()
                      ? 'No free models match your search.'
                      : 'No free models are available right now.'}
                  </Text>
                ) : undefined
              }
              renderItem={({ item }) => {
                const active = item.id === selectedModel;
                const isAuto = item.id === DEFAULT_OPENROUTER_MODEL;
                return (
                  <Pressable
                    testID={`settings-model-option-${item.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={item.name}
                    accessibilityState={{ selected: active }}
                    onPress={() => handleSelectModel(item.id)}
                    style={({ pressed }) => [
                      styles.modelOption,
                      active && styles.modelOptionActive,
                      pressed && styles.pressed,
                    ]}>
                    <View style={styles.modelOptionIcon}>
                      <Ionicons
                        name={isAuto ? 'sparkles-outline' : 'hardware-chip-outline'}
                        size={15}
                        color={active ? MouhTheme.violetSoft : MouhTheme.muted}
                      />
                    </View>
                    <View style={styles.modelOptionText}>
                      <Text style={styles.modelOptionName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.modelOptionId} numberOfLines={1}>
                        {item.subtitle}
                      </Text>
                    </View>
                    {active ? (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={MouhTheme.violetSoft}
                      />
                    ) : null}
                  </Pressable>
                );
              }}
            />

            <Text style={styles.modalHint}>
              Only models with free prompt and completion pricing are listed.
            </Text>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingBottom: 32 },
  heading: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16 },
  eyebrow: {
    color: MouhTheme.violetSoft,
    fontFamily: MouhFonts.bold,
    fontSize: 9,
    letterSpacing: 1.8,
    marginBottom: 6,
  },
  h1: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.extrabold,
    fontSize: 34,
    letterSpacing: -1.1,
  },
  sub: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.regular,
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },
  sectionLabel: {
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.bold,
    fontSize: 9,
    letterSpacing: 1.5,
    marginHorizontal: 36,
    marginBottom: 8,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 14,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: MouhTheme.line,
    backgroundColor: 'rgba(18, 11, 30, 0.78)',
  },
  statusIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(74, 222, 128, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(134, 239, 172, 0.22)',
  },
  modelIcon: {
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    borderColor: 'rgba(196, 181, 253, 0.22)',
  },
  statusText: { flex: 1 },
  statusTitle: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.bold,
    fontSize: 14,
  },
  statusValue: {
    marginTop: 2,
    color: MouhTheme.muted,
    fontFamily: MouhFonts.medium,
    fontSize: 11.5,
  },
  changeButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  changeText: {
    color: MouhTheme.violetSoft,
    fontFamily: MouhFonts.semibold,
    fontSize: 12,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 4,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MouhTheme.line,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  noteText: {
    flex: 1,
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.regular,
    fontSize: 11,
    lineHeight: 16,
  },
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
    backgroundColor: 'rgba(4, 2, 8, 0.68)',
  },
  modalSheet: {
    height: '78%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: MouhTheme.lineStrong,
    backgroundColor: '#150D23',
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  modalHandle: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    marginBottom: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modalTitleWrap: { flex: 1 },
  modalTitle: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.bold,
    fontSize: 18,
  },
  modalSubtitle: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.regular,
    fontSize: 11.5,
    marginTop: 2,
  },
  modalCloseButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: MouhTheme.line,
  },
  searchInput: {
    paddingVertical: 10,
    marginBottom: 8,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  loadingText: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.medium,
    fontSize: 12,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.35)',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
  },
  errorText: {
    flex: 1,
    color: '#FCA5A5',
    fontFamily: MouhFonts.medium,
    fontSize: 11.5,
    lineHeight: 16,
  },
  retryButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.25)',
    backgroundColor: 'rgba(139, 92, 246, 0.22)',
  },
  retryText: {
    color: MouhTheme.violetSoft,
    fontFamily: MouhFonts.semibold,
    fontSize: 11.5,
  },
  modelList: { flex: 1 },
  modelListContent: { paddingBottom: 8 },
  modelOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  modelOptionActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    borderColor: 'rgba(196, 181, 253, 0.30)',
  },
  modelOptionIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  modelOptionText: { flex: 1 },
  modelOptionName: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.semibold,
    fontSize: 13,
  },
  modelOptionId: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.regular,
    fontSize: 10.5,
    marginTop: 2,
  },
  emptyModelsText: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.regular,
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 18,
  },
  modalHint: {
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.regular,
    fontSize: 10,
    lineHeight: 14,
    textAlign: 'center',
    paddingTop: 6,
  },
});
