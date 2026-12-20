import * as SecureStore from 'expo-secure-store';

const API_KEY_ITEM = 'mouh-ai-openrouter-key';

export const apiKeyStorage = {
  async get(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(API_KEY_ITEM);
    } catch {
      return null;
    }
  },

  async set(value: string): Promise<void> {
    await SecureStore.setItemAsync(API_KEY_ITEM, value);
  },

  async remove(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(API_KEY_ITEM);
    } catch {
      // Treat a failed delete as already removed; the key can be replaced on next save.
    }
  },
};
