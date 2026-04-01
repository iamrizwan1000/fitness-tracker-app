import AsyncStorage from '@react-native-async-storage/async-storage';

const WELCOME_COMPLETED_KEY = '@fitness/welcome_completed_v1';

export async function isWelcomeCompleted(): Promise<boolean> {
  const value = await AsyncStorage.getItem(WELCOME_COMPLETED_KEY);
  return value === '1';
}

export async function markWelcomeCompleted(): Promise<void> {
  await AsyncStorage.setItem(WELCOME_COMPLETED_KEY, '1');
}

/** Dev / QA: show welcome again */
export async function resetWelcomeCompletion(): Promise<void> {
  await AsyncStorage.removeItem(WELCOME_COMPLETED_KEY);
}
