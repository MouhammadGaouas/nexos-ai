import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Commissioner_400Regular } from '@expo-google-fonts/commissioner/400Regular';
import { Commissioner_500Medium } from '@expo-google-fonts/commissioner/500Medium';
import { Commissioner_600SemiBold } from '@expo-google-fonts/commissioner/600SemiBold';
import { CrimsonPro_600SemiBold } from '@expo-google-fonts/crimson-pro/600SemiBold';
import { NotoNaskhArabic_600SemiBold } from '@expo-google-fonts/noto-naskh-arabic/600SemiBold';
import { NotoSansArabic_400Regular } from '@expo-google-fonts/noto-sans-arabic/400Regular';
import { NotoSansArabic_500Medium } from '@expo-google-fonts/noto-sans-arabic/500Medium';
import { NotoSansArabic_600SemiBold } from '@expo-google-fonts/noto-sans-arabic/600SemiBold';
import { SplineSansMono_400Regular } from '@expo-google-fonts/spline-sans-mono/400Regular';
import { SplineSansMono_500Medium } from '@expo-google-fonts/spline-sans-mono/500Medium';

import { TabBar } from '@/components/layout/TabBar';
import { DashboardScreen } from '@/features/dashboard/screens/DashboardScreen';
import { MemoryScreen } from '@/features/memory/screens/MemoryScreen';
import { ChatScreen } from '@/features/chat/screens/ChatScreen';
import { useChatHistory } from '@/features/chat/hooks/useChatHistory';
import { SettingsScreen } from '@/features/settings/screens/SettingsScreen';
import { SetupFlowScreen } from '@/features/setup/screens/SetupFlowScreen';
import { DEFAULTS } from '@/constants/defaults';
import { apiKeyStorage } from '@/services/storage/apiKeyStorage';
import { modelStorage } from '@/services/storage/modelStorage';
import { providerStorage } from '@/services/storage/providerStorage';
import { setupStorage } from '@/services/storage/setupStorage';
import {
  DEFAULT_OPENROUTER_MODEL,
  isValidOpenRouterKey,
  normalizeApiKey,
  sendChat,
} from '@/services/ai/aiClient';
import { DEFAULT_GEMINI_MODEL, isValidGeminiKey } from '@/services/ai/geminiClient';
import {
  type ChatMessage,
  type TabName,
  type AiProvider,
} from '@/types';
import { LanguageProvider, useLanguage } from '@/i18n/LanguageProvider';
import { useMemory } from '@/features/memory/hooks/use-memory';
import { NexosTheme } from '@/constants/nexos-theme';
import { uid } from '@/utils/uid';

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AppShell />
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

function AppShell() {
  const insets = useSafeAreaInsets();
  const { t, isRtl, ready } = useLanguage();
  const [tab, setTab] = useState<TabName>('Home');

  const [fontsLoaded] = useFonts({
    Commissioner_400Regular,
    Commissioner_500Medium,
    Commissioner_600SemiBold,
    CrimsonPro_600SemiBold,
    NotoNaskhArabic_600SemiBold,
    NotoSansArabic_400Regular,
    NotoSansArabic_500Medium,
    NotoSansArabic_600SemiBold,
    SplineSansMono_400Regular,
    SplineSansMono_500Medium,
  });

  const { memories, addMemory, removeMemory } = useMemory({ initialMemories: DEFAULTS.memories });
  const {
    conversations,
    activeConversationId,
    messages,
    loadingConversation,
    ready: historyReady,
    startNewChat: resetChatHistory,
    openConversation,
    removeConversation,
    recordUserMessage,
    recordAssistantMessage,
  } = useChatHistory();
  const [draft, setDraft] = useState('');
  const [provider, setProvider] = useState<AiProvider>('openrouter');
  const [openRouterKey, setOpenRouterKey] = useState<string | null>(null);
  const [geminiKey, setGeminiKey] = useState<string | null>(null);
  const [openRouterModel, setOpenRouterModel] = useState(DEFAULT_OPENROUTER_MODEL);
  const [geminiModel, setGeminiModel] = useState(DEFAULT_GEMINI_MODEL);
  const apiKey = provider === 'gemini' ? geminiKey : openRouterKey;
  const selectedModel = provider === 'gemini' ? geminiModel : openRouterModel;
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [memoryDraft, setMemoryDraft] = useState('');
  const [setupComplete, setSetupComplete] = useState<boolean | null>(null);
  const [setupVisible, setSetupVisible] = useState(false);

  useEffect(() => {
    if (!historyReady) return;
    if (activeConversationId === null) {
      setDraft('');
      setChatError(null);
    }
  }, [activeConversationId, historyReady]);

  useEffect(() => {
    (async () => {
      const [
        storedProvider,
        storedOpenRouterKey,
        storedGeminiKey,
        storedOpenRouterModel,
        storedGeminiModel,
        storedSetupComplete,
      ] = await Promise.all([
        providerStorage.get(),
        apiKeyStorage.get('openrouter'),
        apiKeyStorage.get('gemini'),
        modelStorage.get('openrouter'),
        modelStorage.get('gemini'),
        setupStorage.get(),
      ]);
      if (storedProvider) setProvider(storedProvider);
      if (storedOpenRouterKey) {
        setOpenRouterKey(storedOpenRouterKey);
        if (storedOpenRouterModel) setOpenRouterModel(storedOpenRouterModel);
      }
      if (storedGeminiKey) {
        setGeminiKey(storedGeminiKey);
        if (storedGeminiModel) setGeminiModel(storedGeminiModel);
      }
      setSetupComplete(storedSetupComplete);
    })();
  }, []);

  const saveApiKey = useCallback(async (rawKey: string) => {
    const key = normalizeApiKey(rawKey);
    if (provider === 'gemini') {
      if (!isValidGeminiKey(key)) {
        throw new Error(t('apiKey.geminiValidationError'));
      }
      await apiKeyStorage.set(key, 'gemini');
      setGeminiKey(key);
    } else {
      if (!isValidOpenRouterKey(key)) {
        throw new Error(t('apiKey.validationError'));
      }
      await apiKeyStorage.set(key, 'openrouter');
      setOpenRouterKey(key);
    }
    setChatError(null);
  }, [provider, t]);

  const removeApiKey = useCallback(async () => {
    await apiKeyStorage.remove(provider);
    await modelStorage.remove(provider);
    if (provider === 'gemini') {
      setGeminiKey(null);
      setGeminiModel(DEFAULT_GEMINI_MODEL);
    } else {
      setOpenRouterKey(null);
      setOpenRouterModel(DEFAULT_OPENROUTER_MODEL);
    }
    setChatError(null);
  }, [provider]);

  const selectModel = useCallback((modelId: string) => {
    if (provider === 'gemini') {
      setGeminiModel(modelId);
      modelStorage.set(modelId, 'gemini').catch(() => {});
    } else {
      setOpenRouterModel(modelId);
      modelStorage.set(modelId, 'openrouter').catch(() => {});
    }
  }, [provider]);

  const selectProvider = useCallback((next: AiProvider) => {
    setProvider(next);
    providerStorage.set(next).catch(() => {});
    setChatError(null);
  }, []);

  const sendMessage = useCallback(async () => {
    const text = draft.trim();
    if (!text || isSending || loadingConversation) return;
    if (!apiKey) {
      setChatError(t(provider === 'gemini' ? 'ai.geminiMissingKey' : 'ai.missingKey'));
      return;
    }

    const userMessage: ChatMessage = {
      id: uid(),
      role: 'user',
      text,
      createdAt: new Date().toISOString(),
    };
    const history = [...messages, userMessage];
    const conversationId = recordUserMessage(userMessage);

    setDraft('');
    setChatError(null);
    setIsSending(true);

    try {
      const result = await sendChat({
        apiKey,
        messages: history,
        context: { memories },
        model: selectedModel,
        provider,
      });

      if (!result.text) {
        setChatError(t('ai.emptyReply'));
        return;
      }

      const assistantMessage: ChatMessage = {
        id: uid(),
        role: 'assistant',
        text: result.text,
        createdAt: new Date().toISOString(),
      };
      recordAssistantMessage(conversationId, assistantMessage);
    } catch (error) {
      setChatError(
        error instanceof Error ? error.message : t('app.chatGenericError')
      );
    } finally {
      setIsSending(false);
    }
  }, [
    apiKey,
    draft,
    isSending,
    loadingConversation,
    memories,
    messages,
    provider,
    recordAssistantMessage,
    recordUserMessage,
    selectedModel,
    t,
  ]);

  const startNewChat = useCallback(() => {
    if (isSending) return;
    resetChatHistory();
    setDraft('');
    setChatError(null);
  }, [isSending, resetChatHistory]);

  const selectConversation = useCallback(
    (conversationId: string) => {
      if (isSending) return;
      setDraft('');
      setChatError(null);
      openConversation(conversationId).catch(() =>
        setChatError(t('chat.loadConversationError'))
      );
    },
    [isSending, openConversation, t]
  );

  const finishSetup = useCallback(async () => {
    await setupStorage.set(true).catch(() => {});
    setSetupComplete(true);
    setSetupVisible(false);
  }, []);

  const startChat = useCallback(() => setTab('Chat'), []);

  const startScenario = useCallback((prompt: string) => {
    setDraft(prompt);
    setTab('Chat');
  }, []);

  if (!fontsLoaded || !ready || setupComplete === null || !historyReady) {
    return (
      <View style={styles.loading}>
        <StatusBar style="light" />
      </View>
    );
  }

  if (!setupComplete || setupVisible) {
    return (
      <View style={[styles.root, { direction: isRtl ? 'rtl' : 'ltr' }]}>
        <StatusBar style="light" />
        <SetupFlowScreen
          provider={provider}
          apiKey={apiKey}
          onSelectProvider={selectProvider}
          onSaveApiKey={saveApiKey}
          onFinish={finishSetup}
          onClose={setupVisible ? () => setSetupVisible(false) : undefined}
        />
      </View>
    );
  }

  return (
    <View style={[styles.root, { direction: isRtl ? 'rtl' : 'ltr' }]}>
      <StatusBar style="light" />
      <View style={[styles.shell, { paddingTop: insets.top }]}>
        <View style={styles.body}>
          {tab === 'Home' && (
            <DashboardScreen onStartChat={startChat} onStartScenario={startScenario} />
          )}
          {tab === 'Memory' && (
            <MemoryScreen
              memories={memories}
              memoryDraft={memoryDraft}
              onMemoryDraftChange={text => setMemoryDraft(text)}
              onAddMemory={() => addMemory(memoryDraft)}
              onRemoveMemory={removeMemory}
            />
          )}
          {tab === 'Chat' && (
            <ChatScreen
              messages={messages}
              conversations={conversations}
              activeConversationId={activeConversationId}
              draft={draft}
              selectedModel={selectedModel}
              provider={provider}
              apiKey={apiKey}
              isSending={isSending}
              isLoadingConversation={loadingConversation}
              error={chatError}
              onStartNewChat={startNewChat}
              onOpenConversation={selectConversation}
              onDeleteConversation={removeConversation}
              onDraftChange={setDraft}
              onSendMessage={sendMessage}
              onSelectModel={selectModel}
            />
          )}
          {tab === 'Settings' && (
            <SettingsScreen
              apiKey={apiKey}
              selectedModel={selectedModel}
              provider={provider}
              onSaveApiKey={saveApiKey}
              onRemoveApiKey={removeApiKey}
              onSelectModel={selectModel}
              onSelectProvider={selectProvider}
              onRunSetup={() => setSetupVisible(true)}
            />
          )}
        </View>
        <TabBar activeTab={tab} onTabPress={setTab} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: NexosTheme.surface, overflow: 'hidden' },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
    backgroundColor: NexosTheme.surface,
    overflow: 'hidden',
  },
  loading: { flex: 1, backgroundColor: NexosTheme.surface },
  body: { flex: 1 },
});
