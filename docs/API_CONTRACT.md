# API Contract (Backend ↔ Mobile)

This is the **initial contract** for Milestone A (Foundation). It should be copied into the React Native repo and treated as shared source-of-truth.

## API basics
- **Base URL**: (to be defined per environment)
- **API prefix**: `/api/v1`
- **Content-Type**: `application/json`
- **Auth**: Bearer token (exact mechanism to be implemented in backend; mobile sends `Authorization: Bearer <token>`)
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

## Profile / onboarding

### GET `/me`
Returns current user + profile (if set).

Response:
```json
{
  "data": {
    "user": { "id": "…", "name": "…", "email": "…" },
    "profile": {
      "goal": "FatLoss|MuscleGain|Energy",
      "experience_level": "Beginner|Intermediate|Advanced",
      "equipment": "None|Home|Gym",
      "minutes_per_day": 20,
      "days_per_week": 4,
      "units": "Metric|Imperial",
      "timezone": "Asia/Karachi"
    }
  }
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

## Challenges (placeholder for Milestone B)
Contract to be expanded after Milestone A is stable.

## Subscriptions (placeholder for Milestone C)
Contract to be expanded after Milestone A/B:
- entitlement sync endpoints
- receipt validation endpoints

