import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from '@/utils/uid';
import type { StorageData } from '@/types';

class LegacyStorageService {
  async load(): Promise<Partial<StorageData> | null> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as Partial<StorageData>;
    } catch {
      return null;
    }
  }

  async clear(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {
      // Retry cleanup on the next launch if removal fails.
    }
  }
}

export const legacyStorage = new LegacyStorageService();
