import { apiRequest } from './client';

/** GET /recap/weekly */
export type WeeklyRecapDay = {
  date: string;
  had_plan: boolean;
  items_done: number;
  met_two_of_three: boolean;
};

export type WeeklyRecapShareCardType = 'WeeklyRecap' | string;

export type WeeklyRecapShareCard = {
  type: WeeklyRecapShareCardType;
  payload: {
    week_label: string;
    consistency_score: number;
    current_streak_days: number;
    success_days_of_7: number;
  };
};

export type WeeklyRecapData = {
  week: {
    start_date: string;
    end_date: string;
    workouts_completed: number;
    habit_days_completed: number;
    focus_sessions_completed: number;
    consistency_score: number;
  };
  current_streak_days: number;
  days: WeeklyRecapDay[];
  headline: string;
  share_card: WeeklyRecapShareCard;
};

/** GET /share-cards/types */
export type ShareCardTypeInfo = {
  id: string;
  display_name: string;
  payload_keys: string[];
};

export type ShareCardTypesData = {
  types: ShareCardTypeInfo[];
};

/** Challenge objects */
export type ChallengeScoringType = 'consistency' | string;
export type ChallengeStatus = 'active' | string;

export type ChallengeSummary = {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  participants_count: number;
};

export type ChallengeDetail = {
  id: number;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  scoring_type: ChallengeScoringType;
  status: ChallengeStatus;
  /** When true, challenge is hidden from public listing (moderation). */
  is_hidden?: boolean;
  creator_id: number;
  participants_count: number;
  is_participant: boolean;
};

export type PostChallengeBody = {
  title: string;
  description?: string;
  start_date: string;
  end_date: string;
};

export type PostChallengeData = {
  challenge_id: number;
  challenge: ChallengeDetail;
};

export type ChallengesListData = {
  challenges: ChallengeSummary[];
};

type OkResponse = {
  ok: boolean;
};

export type ReportChallengeBody = {
  reason?: string;
};

/** GET /me/blocks */
export type BlockedUser = {
  id: number;
  name: string;
};

export type MeBlocksData = {
  blocked_users: BlockedUser[];
};

/** GET /admin/challenges/hidden */
export type AdminHiddenChallengeRow = {
  id: number;
  title: string;
  creator_id: number;
  reports_count: number;
  updated_at: string;
};

export type AdminHiddenChallengesData = {
  challenges: AdminHiddenChallengeRow[];
};

export type AdminUnhideChallengeData = {
  ok: true;
  challenge_id: number;
};

export type LeaderboardEntry = {
  user_id: number;
  name: string;
  score: number;
  rank: number;
  cheers_received: number;
};

export type ChallengeLeaderboardData = {
  challenge_id: number;
  leaderboard: LeaderboardEntry[];
};

export type PostCheerBody = {
  to_user_id: number;
};

export type PostCheerData = {
  cheer_id: number;
};

export type ChallengeComment = {
  id: number;
  user_id: number;
  body: string;
  created_at: string;
};

export type ChallengeCommentsData = {
  comments: ChallengeComment[];
};

export type PostChallengeCommentBody = {
  body: string;
};

export type PostChallengeCommentData = {
  comment_id: number;
};

export type ReportChallengeCommentBody = {
  reason?: string;
};

/** POST /device-tokens */
export type PostDeviceTokenBody = {
  token: string;
  platform: 'ios' | 'android';
};

export function getWeeklyRecap(token: string) {
  return apiRequest<WeeklyRecapData>('/recap/weekly', { token });
}

export function getShareCardTypes(token: string) {
  return apiRequest<ShareCardTypesData>('/share-cards/types', { token });
}

export function postChallenge(token: string, body: PostChallengeBody) {
  return apiRequest<PostChallengeData>('/challenges', {
    method: 'POST',
    token,
    body: body as unknown as Record<string, unknown>,
  });
}

export function getChallenges(token: string) {
  return apiRequest<ChallengesListData>('/challenges', { token });
}

export function getChallenge(token: string, challengeId: number) {
  return apiRequest<{ challenge: ChallengeDetail }>(`/challenges/${challengeId}`, { token });
}

export function postJoinChallenge(token: string, challengeId: number) {
  return apiRequest<OkResponse>(`/challenges/${challengeId}/join`, {
    method: 'POST',
    token,
    body: {},
  });
}

/** POST /challenges/{id}/report — cannot report a challenge you created. */
export function postReportChallenge(token: string, challengeId: number, body?: ReportChallengeBody) {
  return apiRequest<OkResponse>(`/challenges/${challengeId}/report`, {
    method: 'POST',
    token,
    body: (body ?? {}) as Record<string, unknown>,
  });
}

export function getChallengeLeaderboard(token: string, challengeId: number) {
  return apiRequest<ChallengeLeaderboardData>(`/challenges/${challengeId}/leaderboard`, {
    token,
  });
}

export function postChallengeCheer(token: string, challengeId: number, body: PostCheerBody) {
  return apiRequest<PostCheerData>(`/challenges/${challengeId}/cheers`, {
    method: 'POST',
    token,
    body: body as unknown as Record<string, unknown>,
  });
}

export function getChallengeComments(token: string, challengeId: number) {
  return apiRequest<ChallengeCommentsData>(`/challenges/${challengeId}/comments`, { token });
}

export function postChallengeComment(token: string, challengeId: number, body: PostChallengeCommentBody) {
  return apiRequest<PostChallengeCommentData>(`/challenges/${challengeId}/comments`, {
    method: 'POST',
    token,
    body: body as unknown as Record<string, unknown>,
  });
}

export function reportChallengeComment(token: string, commentId: number, body?: ReportChallengeCommentBody) {
  return apiRequest<OkResponse>(`/challenge-comments/${commentId}/report`, {
    method: 'POST',
    token,
    body: (body ?? {}) as Record<string, unknown>,
  });
}

export function postDeviceToken(token: string, body: PostDeviceTokenBody) {
  return apiRequest<OkResponse>('/device-tokens', {
    method: 'POST',
    token,
    body: body as unknown as Record<string, unknown>,
  });
}

export function getMyBlocks(token: string) {
  return apiRequest<MeBlocksData>('/me/blocks', { token });
}

export function postBlockUser(token: string, userId: number) {
  return apiRequest<OkResponse>('/me/blocks', {
    method: 'POST',
    token,
    body: { user_id: userId },
  });
}

export function deleteBlockUser(token: string, userId: number) {
  return apiRequest<OkResponse>(`/me/blocks/${userId}`, {
    method: 'DELETE',
    token,
  });
}

export function getAdminHiddenChallenges(token: string) {
  return apiRequest<AdminHiddenChallengesData>('/admin/challenges/hidden', { token });
}

export function postAdminUnhideChallenge(token: string, challengeId: number) {
  return apiRequest<AdminUnhideChallengeData>(`/admin/challenges/${challengeId}/unhide`, {
    method: 'POST',
    token,
    body: {},
  });
}
