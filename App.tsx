import { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import { JetBrainsMono_400Regular } from '@expo-google-fonts/jetbrains-mono/400Regular';

import { AmbientBackground } from '@/components/layout/AmbientBackground';
import { TabBar } from '@/components/layout/TabBar';
import { DashboardScreen } from '@/features/dashboard/screens/DashboardScreen';
import { TasksScreen } from '@/features/tasks/screens/TasksScreen';
import { GoalsScreen } from '@/features/goals/screens/GoalsScreen';
import { MemoryScreen } from '@/features/memory/screens/MemoryScreen';
import { ChatScreen } from '@/features/chat/screens/ChatScreen';
import { SettingsScreen } from '@/features/settings/screens/SettingsScreen';
import { storage } from '@/services/storage/asyncStorage';
import { apiKeyStorage } from '@/services/storage/apiKeyStorage';
import { modelStorage } from '@/services/storage/modelStorage';
import {
  DEFAULT_OPENROUTER_MODEL,
  isValidOpenRouterKey,
  normalizeApiKey,
  sendChat,
} from '@/services/ai/aiClient';
import { STORAGE_KEY } from '@/utils/uid';
import { type StorageData, type ChatMessage, type TabName } from '@/types';
import { useTasks } from '@/features/tasks/hooks/use-tasks';
import { useGoals } from '@/features/goals/hooks/use-goals';
import { useMemory } from '@/features/memory/hooks/use-memory';
import { MouhTheme } from '@/constants/mouh-theme';
import { uid } from '@/utils/uid';

const DEFAULTS: StorageData = {
  tasks: [
    { id: '1', title: 'Plan my priorities for today', done: false, createdAt: new Date().toISOString() },
    { id: '2', title: 'Study Machine Learning for 25 minutes', done: false, createdAt: new Date().toISOString() },
    { id: '3', title: 'Review my current project', done: true, createdAt: new Date().toISOString() },
  ],
  goals: [
    { id: 'g1', title: 'Become an AI / ML Engineer', progress: 25 },
    { id: 'g2', title: 'Build useful portfolio projects', progress: 40 },
  ],
  memories: [
    { id: 'm1', text: 'I prefer clear, step-by-step explanations.' },
    { id: 'm2', text: 'My long-term direction is AI and Machine Learning.' },
  ],
  messages: [
    { id: 'welcome', role: 'assistant', text: "Hey! I'm Mouh AI. I can help you plan, reflect, and stay focused. Ask me anything, or tell me what's on your mind." },
  ],
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppShell />
    </SafeAreaProvider>
  );
}

function AppShell() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabName>('Home');
  const [loaded, setLoaded] = useState(false);

  const [fontsLoaded] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    JetBrainsMono_400Regular,
  });

  const { tasks, setTasks, completed, addTask, toggleTask, removeTask } = useTasks({ initialTasks: DEFAULTS.tasks });
  const { goals, setGoals, updateProgress } = useGoals({ initialGoals: DEFAULTS.goals });
  const { memories, setMemories, addMemory, removeMemory } = useMemory({ initialMemories: DEFAULTS.memories });
  const [messages, setMessages] = useState<ChatMessage[]>(DEFAULTS.messages);
  const [draft, setDraft] = useState('');
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState(DEFAULT_OPENROUTER_MODEL);
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [taskDraft, setTaskDraft] = useState('');
  const [memoryDraft, setMemoryDraft] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const data = JSON.parse(raw) as Partial<StorageData>;
          if (data.tasks) setTasks(data.tasks);
          if (data.goals) setGoals(data.goals);
          if (data.memories) setMemories(data.memories);
          if (data.messages?.length) {
            setMessages(
              data.messages.map(message =>
                message.id === 'welcome' && message.text.includes('not configured yet')
                  ? DEFAULTS.messages[0]
                  : message
              )
            );
          }
        }
      } catch {
        /* Start with safe defaults if local data is unavailable. */
      }
      const storedKey = await apiKeyStorage.get();
      if (storedKey) {
        setApiKey(storedKey);
        const storedModel = await modelStorage.get();
        if (storedModel) setSelectedModel(storedModel);
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    storage.save({ tasks, goals, memories, messages }).catch(() =>
      Alert.alert('Storage unavailable', 'Your latest changes may not persist on this device.')
    );
  }, [tasks, goals, memories, messages, loaded]);

  const saveApiKey = useCallback(async (rawKey: string) => {
    const key = normalizeApiKey(rawKey);
    if (!isValidOpenRouterKey(key)) {
      throw new Error('Enter a valid OpenRouter API key. It should start with "sk-or-v1-".');
    }
    await apiKeyStorage.set(key);
    setApiKey(key);
    setChatError(null);
  }, []);

  const removeApiKey = useCallback(async () => {
    await apiKeyStorage.remove();
    await modelStorage.remove();
    setApiKey(null);
    setSelectedModel(DEFAULT_OPENROUTER_MODEL);
    setChatError(null);
  }, []);

  const selectModel = useCallback((modelId: string) => {
    setSelectedModel(modelId);
    modelStorage.set(modelId).catch(() => {});
  }, []);

  const sendMessage = useCallback(async () => {
    const text = draft.trim();
    if (!text || isSending) return;
    if (!apiKey) {
      setChatError('Add your OpenRouter API key in Settings to start chatting.');
      return;
    }

    const userMessage: ChatMessage = { id: uid(), role: 'user', text };
    const history = [...messages, userMessage];

    setMessages(history);
    setDraft('');
    setChatError(null);
    setIsSending(true);

    try {
      const reply = await sendChat({
        apiKey,
        messages: history,
        context: { tasks, goals, memories },
        model: selectedModel,
      });
      setMessages(prev => [...prev, { id: uid(), role: 'assistant', text: reply }]);
    } catch (error) {
      setChatError(
        error instanceof Error ? error.message : 'Something went wrong talking to Mouh AI. Please try again.'
      );
    } finally {
      setIsSending(false);
    }
  }, [apiKey, draft, goals, isSending, memories, messages, selectedModel, tasks]);

  const startNewChat = useCallback(() => {
    if (isSending) return;
    setMessages([{ ...DEFAULTS.messages[0] }]);
    setDraft('');
    setChatError(null);
  }, [isSending]);

  const startChat = useCallback(() => setTab('Chat'), []);

  const startScenario = useCallback((prompt: string) => {
    setDraft(prompt);
    setTab('Chat');
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <AmbientBackground showMesh={tab === 'Home'} />
      <View style={[styles.body, { paddingTop: insets.top }]}>
        {tab === 'Home' && (
          <DashboardScreen onStartChat={startChat} onStartScenario={startScenario} />
        )}
        {tab === 'Tasks' && (
          <TasksScreen
            tasks={tasks}
            taskDraft={taskDraft}
            completed={completed}
            onTaskDraftChange={text => setTaskDraft(text)}
            onAddTask={() => addTask(taskDraft)}
            onTaskToggle={toggleTask}
            onTaskDelete={removeTask}
          />
        )}
        {tab === 'Goals' && (
          <GoalsScreen goals={goals} onGoalProgressChange={updateProgress} />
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
            draft={draft}
            selectedModel={selectedModel}
            isSending={isSending}
            error={chatError}
            onStartNewChat={startNewChat}
            onDraftChange={setDraft}
            onSendMessage={sendMessage}
          />
        )}
        {tab === 'Settings' && (
          <SettingsScreen
            apiKey={apiKey}
            selectedModel={selectedModel}
            onSaveApiKey={saveApiKey}
            onRemoveApiKey={removeApiKey}
            onSelectModel={selectModel}
          />
        )}
      </View>
      <TabBar activeTab={tab} onTabPress={setTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: MouhTheme.bg, overflow: 'hidden' },
  loading: { flex: 1, backgroundColor: MouhTheme.bg },
  body: { flex: 1 },
});
