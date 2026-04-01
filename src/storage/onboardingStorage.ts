import AsyncStorage from '@react-native-async-storage/async-storage';

export type OnboardingGoal =
  | 'lose_fat'
  | 'build_muscle'
  | 'get_stronger'
  | 'mobility'
  | 'general_fitness';

export type OnboardingEquipment = 'none' | 'dumbbells' | 'full_gym' | 'bands' | 'mixed';

export type OnboardingProfile = {
  name?: string;
  goal?: OnboardingGoal;
  daysPerWeek?: 2 | 3 | 4 | 5 | 6;
  minutesPerSession?: 15 | 20 | 30 | 45 | 60;
  equipment?: OnboardingEquipment;
};

const ONBOARDING_COMPLETED_KEY = '@fitness/onboarding_completed_v1';
const ONBOARDING_PROFILE_KEY = '@fitness/onboarding_profile_v1';

export async function isOnboardingCompleted(): Promise<boolean> {
  const value = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY);
  return value === '1';
}

export async function markOnboardingCompleted(): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, '1');
}

export async function resetOnboardingCompletion(): Promise<void> {
  await AsyncStorage.removeItem(ONBOARDING_COMPLETED_KEY);
}

export async function loadOnboardingProfile(): Promise<OnboardingProfile> {
  const raw = await AsyncStorage.getItem(ONBOARDING_PROFILE_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as OnboardingProfile;
  } catch {
    return {};
  }
}

export async function saveOnboardingProfile(profile: OnboardingProfile): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_PROFILE_KEY, JSON.stringify(profile));
}

