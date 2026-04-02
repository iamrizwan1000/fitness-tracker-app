# API Contract (Backend ↔ Mobile)

This is the **initial contract** for Milestone A (Foundation). It should be copied into the React Native repo and treated as shared source-of-truth.

## API basics
- **Base URL**: (to be defined per environment)
- **API prefix**: `/api/v1`
- **Content-Type**: `application/json`
- **Auth**: Laravel Sanctum personal access tokens (Bearer token). Mobile sends `Authorization: Bearer <token>`
- **Time zone**: store user timezone in profile; all “day-based” endpoints use user’s local day.

## Conventions

### Standard response envelope (recommended)
Use a consistent shape to reduce mobile complexity.

Success:
```json
{ "data": { } }
```

Error:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human readable message",
    "details": { }
  }
}
```

### Validation errors
- Return field-level errors in `error.details.fields`.

### Pagination (if used later)
- Cursor or page-based is acceptable, but keep it consistent once chosen.

## Authentication

### POST `/auth/register`
Create an account.

Request:
```json
{
  "name": "Jane",
  "email": "jane@example.com",
  "password": "••••••••",
  "timezone": "Asia/Karachi"
}
```

Response:
```json
{
  "data": {
    "token": "…",
    "user": {
      "id": "uuid-or-int",
      "name": "Jane",
      "email": "jane@example.com"
    }
  }
}
```

### POST `/auth/login`
Request:
```json
{ "email": "jane@example.com", "password": "••••••••" }
```

Response: same as register.

### POST `/auth/logout`
Headers: Authorization required

Response:
```json
{ "data": { "ok": true } }
```

### POST `/auth/password/forgot`
Request:
```json
{ "email": "jane@example.com" }
```

Response:
```json
{ "data": { "ok": true } }
```

### POST `/auth/password/reset`
Request:
```json
{ "token": "…", "email": "jane@example.com", "password": "new••••••••" }
```

Response:
```json
{ "data": { "ok": true } }
```

### GET `/auth/email/verify/{id}/{hash}`
Verify the email address using a **signed** verification link.

- Requires `Authorization: Bearer <token>`
- Link must include the signed URL parameters produced by Laravel verification notification.

Response:
```json
{ "data": { "ok": true } }
```

### POST `/auth/email/resend`
Resend verification email (if not verified).

Headers: Authorization required

Response:
```json
{ "data": { "ok": true } }
```

## Profile / onboarding

### GET `/me`
Returns current user + profile (if set).

Response:
```json
{
  "data": {
    "user": { "id": "…", "name": "…", "email": "…", "is_admin": false },
    "profile": null
  }
}
```

If `profile` exists, it matches:
```json
{
  "goal": "FatLoss|MuscleGain|Energy",
  "experience_level": "Beginner|Intermediate|Advanced",
  "equipment": "None|Home|Gym",
  "minutes_per_day": 20,
  "days_per_week": 4,
  "units": "Metric|Imperial",
  "timezone": "Asia/Karachi"
}
```

### PUT `/me/profile`
Set/update onboarding profile.

Request:
```json
{
  "goal": "FatLoss",
  "experience_level": "Beginner",
  "equipment": "Home",
  "minutes_per_day": 20,
  "days_per_week": 4,
  "units": "Metric",
  "timezone": "Asia/Karachi"
}
```

Notes:
- Fields are **optional** and can be sent step-by-step (`PATCH` semantics using `PUT`).

Response:
```json
{ "data": { "profile": { } } }
```

## Daily loop

### POST `/daily-checkins`
Create today’s check-in (or for a specific date if allowed).

Request:
```json
{
  "date": "2026-03-31",
  "sleep_quality": 4,
  "energy": 3,
  "stress": 2,
  "time_available_minutes": 20,
  "soreness": 2,
  "mood": 3,
  "notes": "optional"
}
```

Response:
```json
{ "data": { "checkin_id": "…" } }
```

### GET `/today`
Fetch today’s state in one call (mobile home screen).
Includes:
- today’s check-in (if exists)
- today’s plan (generated/stored)
- completion status
- streak + score snapshot

Response:
```json
{
  "data": {
    "date": "2026-03-31",
    "checkin": { "id": "…", "energy": 3, "time_available_minutes": 20 },
    "plan": {
      "id": "…",
      "items": [
        {
          "type": "Workout",
          "title": "Full body (20 min)",
          "payload": {
            "duration_minutes": 20,
            "exercises": [
              { "name": "Squat", "sets": 3, "reps": "8-10" }
            ]
          }
        },
        {
          "type": "Habit",
          "title": "Water",
          "payload": { "target": "2000ml" }
        },
        {
          "type": "Focus",
          "title": "Focus sprint",
          "payload": { "minutes": 25 }
        }
      ]
    },
    "completion": {
      "workout_done": false,
      "habit_done": false,
      "focus_done": false
    },
    "streaks": {
      "current_streak_days": 0
    },
    "scores": {
      "weekly_consistency_score": 0
    }
  }
}
```

### POST `/today/complete`
Mark one of today’s items complete.

Request:
```json
{ "item_type": "Workout|Habit|Focus" }
```

Response:
```json
{ "data": { "ok": true, "completion": { } } }
```

## Logging (minimal shapes for v1)

### POST `/workout-logs`
Request:
```json
{
  "date": "2026-03-31",
  "duration_minutes": 20,
  "entries": [
    { "exercise": "Squat", "sets": 3, "reps": "8-10", "weight": "optional" }
  ]
}
```

Response:
```json
{ "data": { "workout_log_id": "…" } }
```

### POST `/habit-logs`
Request:
```json
{
  "date": "2026-03-31",
  "habit_type": "Water|Steps|Protein|Posture",
  "value": "2000ml",
  "completed": true
}
```

Response:
```json
{ "data": { "habit_log_id": "…" } }
```

### POST `/focus-sessions`
Request:
```json
{ "date": "2026-03-31", "minutes": 25, "completed": true }
```

Response:
```json
{ "data": { "focus_session_id": "…" } }
```

## Progress

### GET `/progress/summary`
Returns streak and a weekly summary for the progress screen.

Response:
```json
{
  "data": {
    "current_streak_days": 7,
    "week": {
      "start_date": "2026-03-25",
      "end_date": "2026-03-31",
      "workouts_completed": 4,
      "habit_days_completed": 6,
      "focus_sessions_completed": 5,
      "consistency_score": 82
    }
  }
}
```

## Engagement (Milestone B)

Challenge dates (`start_date`, `end_date`) are **calendar `Y-m-d` strings in UTC** for listing and eligibility (join allowed while `end_date` ≥ today UTC).

### GET `/recap/weekly`
Rich weekly recap for sharing + analytics (uses the user’s **profile/user timezone** for the week window, same as progress).

Response (200) includes `week` (same shape as `GET /progress/summary`), `current_streak_days`, per-day `days[]`, `headline`, and `share_card` (`type: WeeklyRecap` + `payload` for mobile rendering).

### GET `/share-cards/types`
Static catalog of share card layouts mobile can render (`id`, `display_name`, `payload_keys[]`).

### GET `/challenges`
Lists up to 50 **active** challenges (`status` active, `end_date` ≥ today UTC, **not** `is_hidden`).

### POST `/challenges`
Creates a challenge; creator is auto-enrolled as a participant. **Rate limit:** 10 creates per user per day (higher in `testing`).

Request:
```json
{
  "title": "June consistency",
  "description": "optional",
  "start_date": "2026-06-01",
  "end_date": "2026-06-14"
}
```

`end_date` must be ≥ `start_date` and must not be **before today (UTC)**.

### GET `/challenges/{id}`
Challenge detail plus `is_participant` and `is_hidden` for the current user. If the challenge is **hidden** (moderation), it is only visible to the **creator** and **admins**; others receive **404**.

### POST `/challenges/{id}/report`
Report spam or abuse on a challenge (not your own). Optional body: `{ "reason": "…" }`. Unique reporters are counted; when the count reaches **`MODERATION_CHALLENGE_REPORTS_TO_HIDE`** (default **5**, see `config/moderation.php`), the challenge is marked **hidden** (removed from discovery; existing participants keep access via direct ID until you adjust product rules).

### POST `/challenges/{id}/join`
Joins the challenge (422 if already ended).

### GET `/challenges/{id}/leaderboard`
**Participants only.** Ranks by **consistency days** in `[start_date, end_date]` intersected with days on or after the participant row’s `created_at` (join time): count `plan_days` where **≥ 2 of 3** items complete. Includes `cheers_received` per user. If the viewer has **blocked** another participant (or been blocked), that participant’s **`name` is shown as `Member`** (user id is still stable for sorting).

### POST `/challenges/{id}/cheers`
Body: `{ "to_user_id": 5 }`. Both users must be participants; cannot cheer yourself (422). **Blocked pairs** (either direction) receive **403**.

### GET `/challenges/{id}/comments`
**Participants only.** Recent comments (`is_hidden` excluded). Comments from users you **blocked** or who **blocked you** are omitted.

### POST `/challenges/{id}/comments`
Body: `{ "body": "…" }` (max 2000 chars). Participants only.

### POST `/challenge-comments/{id}/report`
Participants only. Body: `{ "reason": "optional" }`. One report per user per comment; **3 unique reporters** sets `is_hidden` on the comment.

### GET `/me/blocks`
Lists users the current user has blocked (`blocked_users[]`: `id`, `name`).

### POST `/me/blocks`
Body: `{ "user_id": 5 }`. Cannot block yourself (422). Idempotent if already blocked.

### DELETE `/me/blocks/{userId}`
Unblocks the given user id (no-op if not blocked).

### Admin (requires `users.is_admin = true` on the authenticated user)

### GET `/admin/challenges/hidden`
Lists hidden challenges (`id`, `title`, `creator_id`, `reports_count`, `updated_at`).

### POST `/admin/challenges/{id}/unhide`
Clears `is_hidden` so the challenge appears in `GET /challenges` again.

### POST `/device-tokens`
Registers/refreshes a push token for the current user (upsert by `token`).

```json
{ "token": "…", "platform": "ios|android" }
```

Actual push delivery (check-in / recap reminders) is wired separately (queues + FCM/APNs).
This repo now includes the scheduler + queue scaffold for reminders, but ships with a **null push sender** (logs only) until a real provider is configured.

## Analytics (Real-world readiness)

### POST `/analytics/events`
Ingest mobile funnel events for measurement (retention + conversion).

Request:
```json
{
  "name": "OnboardingCompleted",
  "client_event_id": "evt-uuid-from-client",
  "occurred_at": "2026-04-02T10:00:00Z",
  "platform": "ios|android|web",
  "app_version": "1.0.0",
  "device_timezone": "Asia/Karachi",
  "properties": {
    "source": "mobile"
  }
}
```

Notes:
- `client_event_id` is optional but recommended; it is **idempotent per user** (duplicates won't create a second row).

Response (201):
```json
{ "data": { "ok": true, "event_id": "…" } }
```

## Subscriptions (placeholder for Milestone C)
Contract to be expanded after Milestone A/B:
- entitlement sync endpoints
- receipt validation endpoints

