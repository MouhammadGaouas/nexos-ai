import AsyncStorage from '@react-native-async-storage/async-storage';

import { type Language } from '@/i18n/translations';

const LANGUAGE_KEY = 'mouh-ai-language';

function isLanguage(value: string | null): value is Language {
  return value === 'en' || value === 'ar';
}

export const languageStorage = {
  async get(): Promise<Language | null> {
    try {
      const value = await AsyncStorage.getItem(LANGUAGE_KEY);
      return isLanguage(value) ? value : null;
    } catch {
      return null;
    }
  },

  async set(language: Language): Promise<void> {
    await AsyncStorage.setItem(LANGUAGE_KEY, language);
  },
};
