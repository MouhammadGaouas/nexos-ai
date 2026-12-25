import * as SecureStore from 'expo-secure-store';

import { type AiProvider } from '@/types';

const API_KEY_ITEMS: Record<AiProvider, string> = {
  openrouter: 'mouh-ai-openrouter-key',
  gemini: 'mouh-ai-gemini-key',
};

export const apiKeyStorage = {
  async get(provider: AiProvider = 'openrouter'): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(API_KEY_ITEMS[provider]);
    } catch {
      return null;
    }
  },

  async set(value: string, provider: AiProvider = 'openrouter'): Promise<void> {
    await SecureStore.setItemAsync(API_KEY_ITEMS[provider], value);
  },

  async remove(provider: AiProvider = 'openrouter'): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(API_KEY_ITEMS[provider]);
    } catch {
      // Treat a failed delete as already removed; the key can be replaced on next save.
    }
  },
};
