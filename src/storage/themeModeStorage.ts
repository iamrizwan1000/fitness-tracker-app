import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'fittrack_color_mode_v1';

export type StoredColorMode = 'light' | 'dark' | 'system';

export async function loadStoredColorMode(): Promise<StoredColorMode | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      return raw;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export async function saveStoredColorMode(mode: StoredColorMode): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, mode);
  } catch {
    /* ignore */
  }
}
