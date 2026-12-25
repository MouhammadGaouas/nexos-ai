import AsyncStorage from '@react-native-async-storage/async-storage';

import { type AiProvider } from '@/types';

const SELECTED_MODEL_KEYS: Record<AiProvider, string> = {
  openrouter: 'mouh-ai-selected-model',
  gemini: 'mouh-ai-selected-gemini-model',
};

export const modelStorage = {
  async get(provider: AiProvider = 'openrouter'): Promise<string | null> {
    try {
      const value = await AsyncStorage.getItem(SELECTED_MODEL_KEYS[provider]);
      const trimmed = value?.trim();
      return trimmed ? trimmed : null;
    } catch {
      return null;
    }
  },

  async set(modelId: string, provider: AiProvider = 'openrouter'): Promise<void> {
    await AsyncStorage.setItem(SELECTED_MODEL_KEYS[provider], modelId);
  },

  async remove(provider: AiProvider = 'openrouter'): Promise<void> {
    try {
      await AsyncStorage.removeItem(SELECTED_MODEL_KEYS[provider]);
    } catch {
      // Treat a failed delete as already removed; the default model is used next time.
    }
  },
};
