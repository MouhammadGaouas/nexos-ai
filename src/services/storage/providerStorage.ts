import AsyncStorage from '@react-native-async-storage/async-storage';

import { type AiProvider } from '@/types';

const PROVIDER_KEY = 'mouh-ai-provider';

function isAiProvider(value: string | null): value is AiProvider {
  return value === 'openrouter' || value === 'gemini';
}

export const providerStorage = {
  async get(): Promise<AiProvider | null> {
    try {
      const value = await AsyncStorage.getItem(PROVIDER_KEY);
      return isAiProvider(value) ? value : null;
    } catch {
      return null;
    }
  },

  async set(provider: AiProvider): Promise<void> {
    await AsyncStorage.setItem(PROVIDER_KEY, provider);
  },
};
