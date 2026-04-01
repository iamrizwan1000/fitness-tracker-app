import { apiRequest } from './client';
import type { AuthUser } from './types';

export type ApiUnits = 'Metric' | 'Imperial';

export type ApiGoal = 'FatLoss' | 'MuscleGain' | 'Strength' | 'Mobility' | 'GeneralFitness';
export type ApiExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type ApiEquipment = 'None' | 'Home' | 'Gym' | 'Bands' | 'Mixed';

export type ApiOnboardingProfile = {
  goal: ApiGoal | null;
  experience_level: ApiExperienceLevel | null;
  equipment: ApiEquipment | null;
  minutes_per_day: number | null;
  days_per_week: number | null;
  units: ApiUnits | null;
  timezone: string | null;
};

export type GetMeData = {
  user: AuthUser;
  profile: ApiOnboardingProfile | null;
};

export type PutProfileBody = Partial<{
  goal: ApiGoal;
  experience_level: ApiExperienceLevel;
  equipment: ApiEquipment;
  minutes_per_day: number;
  days_per_week: number;
  units: ApiUnits;
  timezone: string;
}>;

export type PutProfileData = {
  profile: ApiOnboardingProfile;
};

export function getMe(token: string) {
  return apiRequest<GetMeData>('/me', { token });
}

export function putMyProfile(token: string, body: PutProfileBody) {
  return apiRequest<PutProfileData>('/me/profile', {
    method: 'PUT',
    token,
    body: body as unknown as Record<string, unknown>,
  });
}
