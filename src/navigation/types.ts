import type { NavigatorScreenParams } from '@react-navigation/native';
import type { HabitType, WorkoutLogEntry } from '../api/dailyLoopApi';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ResetPassword: { email?: string } | undefined;
};

export type TodayStackParamList = {
  Home: undefined;
  DailyCheckin: { date?: string } | undefined;
  WorkoutLog: { date: string; initialEntries?: WorkoutLogEntry[]; suggestedDuration?: number };
  HabitLog: { date: string; habitType?: HabitType };
  FocusLog: { date: string; suggestedMinutes?: number };
};

export type EngageStackParamList = {
  EngageHome: undefined;
  WeeklyRecap: undefined;
  Challenges: undefined;
  CreateChallenge: undefined;
  ChallengeDetail: { challengeId: number };
};

export type SettingsStackParamList = {
  SettingsMain: undefined;
  BlockedUsers: undefined;
  AdminHiddenChallenges: undefined;
  ThemeShowcase: undefined;
};

export type MainTabParamList = {
  Today: NavigatorScreenParams<TodayStackParamList>;
  Engage: NavigatorScreenParams<EngageStackParamList>;
  Settings: NavigatorScreenParams<SettingsStackParamList>;
};
