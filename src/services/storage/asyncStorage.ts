import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from '@/utils/uid';
import type { StorageData } from '@/types';

class AsyncStorageService {
  async load(): Promise<Partial<StorageData>> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const data = JSON.parse(raw) as Partial<StorageData>;
      return data;
    } catch {
      return {};
    }
  }

  async save(data: StorageData): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Silently fail — persistence is best-effort
    }
  }
}

export const storage = new AsyncStorageService();
