import AsyncStorage from '@react-native-async-storage/async-storage';

const SETUP_KEY = 'nexos-setup-complete';

export const setupStorage = {
  async get(): Promise<boolean> {
    try {
      return (await AsyncStorage.getItem(SETUP_KEY)) === 'true';
    } catch {
      return false;
    }
  },

  async set(complete: boolean): Promise<void> {
    await AsyncStorage.setItem(SETUP_KEY, complete ? 'true' : 'false');
  },
};
