import AsyncStorage from '@react-native-async-storage/async-storage';

import { type AiProvider } from '@/types';

const API_KEY_ITEMS: Record<AiProvider, string> = {
  openrouter: 'mouh-ai-openrouter-key',
  gemini: 'mouh-ai-gemini-key',
};

export const apiKeyStorage = {
  async get(provider: AiProvider = 'openrouter'): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(API_KEY_ITEMS[provider]);
    } catch {
      return null;
    }
  },

  async set(value: string, provider: AiProvider = 'openrouter'): Promise<void> {
    await AsyncStorage.setItem(API_KEY_ITEMS[provider], value);
  },

  async remove(provider: AiProvider = 'openrouter'): Promise<void> {
    try {
      await AsyncStorage.removeItem(API_KEY_ITEMS[provider]);
    } catch {
      // Treat a failed delete as already removed; the key can be replaced on next save.
    }
  },
};
