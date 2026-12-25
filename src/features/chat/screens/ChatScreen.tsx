import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/PageHeader';
import { NexosFonts, NexosTheme } from '@/constants/nexos-theme';
import { ChatHistorySheet } from '@/features/chat/components/ChatHistorySheet';
import { MarkdownMessage } from '@/features/chat/components/MarkdownMessage';
import { ModelPickerSheet } from '@/features/chat/components/ModelPickerSheet';
import { useModelOptions } from '@/features/chat/hooks/useModelOptions';
import { useLanguage } from '@/i18n/LanguageProvider';
import { DEFAULT_OPENROUTER_MODEL } from '@/services/ai/aiClient';
import { DEFAULT_GEMINI_MODEL } from '@/services/ai/geminiClient';
import {
  type AiProvider,
  type ChatMessage,
  type ConversationSummary,
} from '@/types';

type ChatScreenProps = {
  messages: ChatMessage[];
  conversations: ConversationSummary[];
  activeConversationId: string | null;
  draft: string;
  selectedModel: string;
  provider?: AiProvider;
  apiKey: string | null;
  isSending: boolean;
  isLoadingConversation?: boolean;
  error?: string | null;
  onStartNewChat: () => void;
  onOpenConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
  onDraftChange: (text: string) => void;
  onSendMessage: () => void;
  onSelectModel: (modelId: string) => void;
};

export function ChatScreen({
  messages,
  conversations,
  activeConversationId,
  draft,
  selectedModel,
  provider = 'openrouter',
  apiKey,
  isSending,
  isLoadingConversation = false,
  error,
  onStartNewChat,
  onOpenConversation,
  onDeleteConversation,
  onDraftChange,
  onSendMessage,
  onSelectModel,
}: ChatScreenProps) {
  const { t } = useLanguage();
  const flatListRef = useRef<FlatList>(null);
  const [modelPickerVisible, setModelPickerVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [listResetKey, setListResetKey] = useState(0);
  const {
    models,
    loading: modelsLoading,
    error: modelsError,
    reload: reloadModels,
  } = useModelOptions({ apiKey, provider, autoLoad: false });
  const canSend = draft.trim().length > 0 && !isSending && !isLoadingConversation;
  const defaultModelId =
    provider === 'gemini' ? DEFAULT_GEMINI_MODEL : DEFAULT_OPENROUTER_MODEL;
  const modelLabel =
    selectedModel === defaultModelId
      ? provider === 'gemini'
        ? t('chat.geminiDefaultModelName')
        : t('chat.autoModelName')
      : (models.find(model => model.id === selectedModel)?.name ?? selectedModel);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [messages, isSending, error, listResetKey]);

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === 'user';
    if (isUser) {
      return (
        <View style={styles.userRow}>
          <View style={styles.userBubble}>
            <AppText style={styles.userRole}>{t('chat.userRole')}</AppText>
            <MarkdownMessage text={item.text} size="md" />
          </View>
        </View>
      );
    }

    return (
      <View style={styles.aiRow}>
        <View style={styles.aiArticle}>
          <View style={styles.aiHeader}>
            <MaterialIcons name="auto-awesome" size={14} color={NexosTheme.primary} />
            <AppText style={styles.aiRole}>{t('chat.aiLabel')}</AppText>
          </View>
          <MarkdownMessage text={item.text} size="lg" />
        </View>
      </View>
    );
  };

  const openModelPicker = () => {
    setModelPickerVisible(true);
    if (apiKey && models.length === 0 && !modelsLoading) {
      reloadModels().catch(() => {});
    }
  };

  const closeModelPicker = () => {
    setModelPickerVisible(false);
  };

  const handleSelectConversation = (conversationId: string) => {
    setHistoryVisible(false);
    setListResetKey(key => key + 1);
    onOpenConversation(conversationId);
  };

  const renderFooter = () => (
    <View style={styles.footer}>
      {isSending ? (
        <View testID="chat-typing" style={styles.aiArticle}>
          <View style={styles.aiHeader}>
            <MaterialIcons name="auto-awesome" size={14} color={NexosTheme.primary} />
            <AppText style={styles.aiRole}>{t('chat.aiLabel')}</AppText>
          </View>
          <View style={styles.typingRow}>
            <ActivityIndicator size="small" color={NexosTheme.primary} />
            <AppText style={styles.typingText}>{t('chat.thinking')}</AppText>
          </View>
        </View>
      ) : null}
      {error ? (
        <View testID="chat-error" accessibilityRole="alert" style={styles.errorBanner}>
          <MaterialIcons
            name="error-outline"
            size={16}
            color={NexosTheme.error}
            style={styles.errorIcon}
          />
          <AppText style={styles.errorText}>{error}</AppText>
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerArea}>
        <PageHeader
          eyebrow={t('chat.aiLabel')}
          title={t('chat.headingTitle')}
          subtitle={t('chat.headingSubtitle')}
          right={
            <View style={styles.headerActions}>
              <Pressable
                testID="chat-history"
                accessibilityRole="button"
                accessibilityLabel={t('chat.historyA11y')}
                accessibilityState={{ disabled: isSending }}
                disabled={isSending}
                onPress={() => setHistoryVisible(true)}
                style={({ pressed }) => [
                  styles.headerButton,
                  isSending && styles.headerButtonDisabled,
                  pressed && !isSending && styles.headerButtonPressed,
                ]}>
                <MaterialIcons name="history" size={14} color={NexosTheme.primary} />
                <AppText numberOfLines={1} style={styles.headerButtonText}>
                  {t('chat.history')}
                </AppText>
              </Pressable>
              <Pressable
                testID="chat-new"
                accessibilityRole="button"
                accessibilityLabel={t('chat.newChatA11y')}
                accessibilityState={{ disabled: isSending }}
                disabled={isSending}
                onPress={onStartNewChat}
                style={({ pressed }) => [
                  styles.headerButton,
                  isSending && styles.headerButtonDisabled,
                  pressed && !isSending && styles.headerButtonPressed,
                ]}>
                <MaterialIcons name="edit-square" size={14} color={NexosTheme.primary} />
                <AppText numberOfLines={1} style={styles.headerButtonText}>
                  {t('chat.newChat')}
                </AppText>
              </Pressable>
            </View>
          }
        />
      </View>

      <FlatList
        key={`${activeConversationId ?? 'new'}-${listResetKey}`}
        ref={flatListRef}
        style={styles.messages}
        data={messages}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.chatMessages}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        ListEmptyComponent={
          isLoadingConversation ? (
            <View style={styles.loadingState}>
              <ActivityIndicator size="small" color={NexosTheme.primary} />
              <AppText style={styles.loadingText}>
                {t('chat.loadingConversation')}
              </AppText>
            </View>
          ) : undefined
        }
        ListFooterComponent={renderFooter}
      />

      <View style={styles.composerArea}>
        <Pressable
          testID="chat-model-pill"
          accessibilityRole="button"
          accessibilityLabel={t('settings.changeModelA11y', { model: modelLabel })}
          onPress={openModelPicker}
          style={({ pressed }) => [styles.modelPill, pressed && styles.modelPillPressed]}>
          <MaterialIcons name="auto-awesome" size={16} color={NexosTheme.primary} />
          <AppText style={styles.modelPillText} numberOfLines={1}>
            {modelLabel}
          </AppText>
          <MaterialIcons
            name="keyboard-arrow-down"
            size={18}
            color={NexosTheme.onSurfaceVariant}
          />
        </Pressable>
        <View style={styles.chatComposer}>
          <Input
            value={draft}
            onChangeText={onDraftChange}
            placeholder={t('chat.placeholder')}
            multiline
            style={styles.chatInput}
          />
          <Pressable
            testID="chat-send"
            accessibilityRole="button"
            accessibilityLabel={t('chat.sendA11y')}
            accessibilityState={{ disabled: !canSend, busy: isSending }}
            disabled={!canSend}
            onPress={onSendMessage}
            style={({ pressed }) => [
              styles.sendButton,
              !canSend && styles.sendDisabled,
              pressed && canSend && styles.sendPressed,
            ]}>
            <MaterialIcons name="arrow-upward" size={20} color={NexosTheme.onPrimary} />
          </Pressable>
        </View>
        <AppText style={styles.disclaimer}>{t('chat.disclaimer')}</AppText>
      </View>
      <ModelPickerSheet
        visible={modelPickerVisible}
        provider={provider}
        apiKey={apiKey}
        selectedModel={selectedModel}
        models={models}
        loading={modelsLoading}
        error={modelsError}
        onRetry={() => reloadModels().catch(() => {})}
        onSelectModel={onSelectModel}
        onClose={closeModelPicker}
        testIDPrefix="chat-model"
      />
      <ChatHistorySheet
        visible={historyVisible}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={onDeleteConversation}
        onClose={() => setHistoryVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: NexosTheme.surface,
  },
  headerArea: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: NexosTheme.surfaceHigh,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
  },
  headerButtonDisabled: {
    opacity: 0.45,
  },
  headerButtonPressed: {
    backgroundColor: NexosTheme.surfaceHighest,
  },
  headerButtonText: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  messages: {
    flex: 1,
  },
  loadingState: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 24,
  },
  loadingText: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  chatMessages: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  footer: {
    gap: 12,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  userBubble: {
    width: '80%',
    backgroundColor: NexosTheme.secondary,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
  },
  userRole: {
    color: '#F1F2F8BF',
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  aiRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  aiArticle: {
    width: '100%',
    paddingVertical: 8,
    gap: 12,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  aiRole: {
    color: NexosTheme.primary,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typingText: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 136, 135, 0.45)',
    backgroundColor: NexosTheme.surfaceContainer,
  },
  errorIcon: {
    marginTop: 2,
  },
  errorText: {
    flex: 1,
    color: NexosTheme.error,
    fontFamily: NexosFonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  composerArea: {
    borderTopWidth: 1,
    borderTopColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surface,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    gap: 8,
  },
  modelPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: NexosTheme.surfaceContainer,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
  },
  modelPillPressed: {
    backgroundColor: NexosTheme.surfaceHigh,
  },
  modelPillText: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
    flexShrink: 1,
  },
  chatComposer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  chatInput: {
    flex: 1,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    textAlignVertical: 'center',
    minHeight: 48,
    maxHeight: 112,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.primary,
  },
  sendPressed: {
    opacity: 0.88,
  },
  sendDisabled: {
    opacity: 0.45,
  },
  disclaimer: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
});
