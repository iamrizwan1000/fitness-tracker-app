import { apiRequest } from './client';

/** POST /daily-checkins */
export type PostDailyCheckinBody = {
  date: string;
  sleep_quality?: number;
  energy?: number;
  stress?: number;
  soreness?: number;
  mood?: number;
  time_available_minutes?: number;
  notes?: string;
};

export type PostDailyCheckinData = {
  checkin_id: number;
};

/** GET /today */
export type PlanItemType = 'Workout' | 'Habit' | 'Focus';

export type TodayCheckin = {
  id: number;
  sleep_quality?: number;
  energy?: number;
  stress?: number;
  soreness?: number;
  mood?: number;
  time_available_minutes?: number;
  notes?: string;
} | null;

export type WorkoutExercisePayload = {
  name: string;
  sets: number;
  reps: string;
};

export type TodayPlanItem = {
  type: PlanItemType;
  title: string;
  payload: Record<string, unknown>;
};

export type TodayCompletion = {
  workout_done: boolean;
  habit_done: boolean;
  focus_done: boolean;
};

export type GetTodayData = {
  date: string;
  checkin: TodayCheckin;
  plan: {
    id: number;
    items: TodayPlanItem[];
  };
  completion: TodayCompletion;
  streaks: { current_streak_days: number };
  scores: { weekly_consistency_score: number };
};

/** POST /today/complete */
export type PostTodayCompleteBody = {
  item_type: PlanItemType;
};

export type PostTodayCompleteData = {
  ok: boolean;
  completion: TodayCompletion;
};

/** POST /workout-logs */
export type WorkoutLogEntry = {
  exercise: string;
  sets: number;
  reps: string;
  weight?: string;
};

export type PostWorkoutLogBody = {
  date: string;
  duration_minutes?: number;
  entries: WorkoutLogEntry[];
};

export type PostWorkoutLogData = {
  workout_log_id: number;
};

/** POST /habit-logs */
export type HabitType = 'Water' | 'Steps' | 'Protein' | 'Posture';

export type PostHabitLogBody = {
  date: string;
  habit_type: HabitType;
  value?: string;
  completed?: boolean;
};

export type PostHabitLogData = {
  habit_log_id: number;
};

/** POST /focus-sessions */
export type PostFocusSessionBody = {
  date: string;
  minutes: number;
  completed?: boolean;
};

export type PostFocusSessionData = {
  focus_session_id: number;
};

/** GET /progress/summary */
export type ProgressSummaryData = {
  current_streak_days: number;
  week: {
    start_date: string;
    end_date: string;
    workouts_completed: number;
    habit_days_completed: number;
    focus_sessions_completed: number;
    consistency_score: number;
  };
};

export function postDailyCheckin(token: string, body: PostDailyCheckinBody) {
  return apiRequest<PostDailyCheckinData>('/daily-checkins', {
    method: 'POST',
    token,
    body: body as unknown as Record<string, unknown>,
  });
}

export function getToday(token: string) {
  return apiRequest<GetTodayData>('/today', { token });
}

export function postTodayComplete(token: string, body: PostTodayCompleteBody) {
  return apiRequest<PostTodayCompleteData>('/today/complete', {
    method: 'POST',
    token,
    body: body as unknown as Record<string, unknown>,
  });
}

export function postWorkoutLog(token: string, body: PostWorkoutLogBody) {
  return apiRequest<PostWorkoutLogData>('/workout-logs', {
    method: 'POST',
    token,
    body: body as unknown as Record<string, unknown>,
  });
}

export function postHabitLog(token: string, body: PostHabitLogBody) {
  return apiRequest<PostHabitLogData>('/habit-logs', {
    method: 'POST',
    token,
    body: body as unknown as Record<string, unknown>,
  });
}

export function postFocusSession(token: string, body: PostFocusSessionBody) {
  return apiRequest<PostFocusSessionData>('/focus-sessions', {
    method: 'POST',
    token,
    body: body as unknown as Record<string, unknown>,
  });
}

export function getProgressSummary(token: string) {
  return apiRequest<ProgressSummaryData>('/progress/summary', { token });
}
