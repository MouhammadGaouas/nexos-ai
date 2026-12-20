import AsyncStorage from '@react-native-async-storage/async-storage';

const SELECTED_MODEL_KEY = 'mouh-ai-selected-model';

export const modelStorage = {
  async get(): Promise<string | null> {
    try {
      const value = await AsyncStorage.getItem(SELECTED_MODEL_KEY);
      const trimmed = value?.trim();
      return trimmed ? trimmed : null;
    } catch {
      return null;
    }
  },

  async set(modelId: string): Promise<void> {
    await AsyncStorage.setItem(SELECTED_MODEL_KEY, modelId);
  },

  async remove(): Promise<void> {
    try {
      await AsyncStorage.removeItem(SELECTED_MODEL_KEY);
    } catch {
      // Treat a failed delete as already removed; the default model is used next time.
    }
  },
};
