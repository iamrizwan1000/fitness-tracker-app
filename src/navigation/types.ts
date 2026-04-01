import type { HabitType, WorkoutLogEntry } from '../api/dailyLoopApi';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ResetPassword: { email?: string } | undefined;
};

export type MainStackParamList = {
  Home: undefined;
  DailyCheckin: { date?: string } | undefined;
  WorkoutLog: { date: string; initialEntries?: WorkoutLogEntry[]; suggestedDuration?: number };
  HabitLog: { date: string; habitType?: HabitType };
  FocusLog: { date: string; suggestedMinutes?: number };
};
