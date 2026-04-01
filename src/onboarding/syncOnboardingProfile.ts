import type { PutProfileBody } from '../api/onboardingProfileApi';
import * as onboardingProfileApi from '../api/onboardingProfileApi';
import { getDeviceTimezone } from '../lib/deviceTimezone';
import { loadOnboardingProfile } from '../storage/onboardingStorage';

function mapGoal(goal: string | undefined): PutProfileBody['goal'] | undefined {
  switch (goal) {
    case 'lose_fat':
      return 'FatLoss';
    case 'build_muscle':
      return 'MuscleGain';
    case 'get_stronger':
      return 'Strength';
    case 'mobility':
      return 'Mobility';
    case 'general_fitness':
      return 'GeneralFitness';
    default:
      return undefined;
  }
}

function mapEquipment(eq: string | undefined): PutProfileBody['equipment'] | undefined {
  switch (eq) {
    case 'none':
      return 'None';
    case 'dumbbells':
      return 'Home';
    case 'full_gym':
      return 'Gym';
    case 'bands':
      return 'Bands';
    case 'mixed':
      return 'Mixed';
    default:
      return undefined;
  }
}

function mapExperience(
  level: string | undefined,
): PutProfileBody['experience_level'] | undefined {
  switch (level) {
    case 'beginner':
      return 'Beginner';
    case 'intermediate':
      return 'Intermediate';
    case 'advanced':
      return 'Advanced';
    default:
      return undefined;
  }
}

function mapUnits(u: string | undefined): PutProfileBody['units'] | undefined {
  switch (u) {
    case 'metric':
      return 'Metric';
    case 'imperial':
      return 'Imperial';
    default:
      return undefined;
  }
}

export async function syncOnboardingProfile(token: string): Promise<void> {
  const local = await loadOnboardingProfile();
  const body: PutProfileBody = {};

  const goal = mapGoal(local.goal);
  if (goal) body.goal = goal;

  const equipment = mapEquipment(local.equipment);
  if (equipment) body.equipment = equipment;

  const experience = mapExperience(local.experienceLevel);
  if (experience) body.experience_level = experience;

  if (local.daysPerWeek) body.days_per_week = local.daysPerWeek;
  if (local.minutesPerSession) body.minutes_per_day = local.minutesPerSession;

  const units = mapUnits(local.units);
  if (units) body.units = units;

  body.timezone = getDeviceTimezone();

  const hasAnyUserInput =
    !!goal ||
    !!equipment ||
    !!experience ||
    !!local.daysPerWeek ||
    !!local.minutesPerSession ||
    !!units;
  if (!hasAnyUserInput) return;

  // GET /me is useful if server hasn't created profile yet (and also validates token).
  // Either way, PUT is safe: unspecified fields are not cleared server-side.
  await onboardingProfileApi.getMe(token);
  await onboardingProfileApi.putMyProfile(token, body);
}

