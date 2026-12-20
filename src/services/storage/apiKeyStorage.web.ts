import AsyncStorage from '@react-native-async-storage/async-storage';

const API_KEY_ITEM = 'mouh-ai-openrouter-key';

export const apiKeyStorage = {
  async get(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(API_KEY_ITEM);
    } catch {
      return null;
    }
  },

  async set(value: string): Promise<void> {
    await AsyncStorage.setItem(API_KEY_ITEM, value);
  },

  async remove(): Promise<void> {
    try {
      await AsyncStorage.removeItem(API_KEY_ITEM);
    } catch {
      // Treat a failed delete as already removed; the key can be replaced on next save.
    }
  },
};
