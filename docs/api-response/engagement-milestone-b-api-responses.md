# Engagement (Milestone B) — API Responses (Mobile Reference)

Base prefix: `/api/v1`  
All endpoints require `Authorization: Bearer <token>` unless noted.

---

## GET `/recap/weekly`

### Response (200)

```json
{
  "data": {
    "week": {
      "start_date": "2026-03-30",
      "end_date": "2026-04-05",
      "workouts_completed": 4,
      "habit_days_completed": 6,
      "focus_sessions_completed": 5,
      "consistency_score": 82
    },
    "current_streak_days": 7,
    "days": [
      {
        "date": "2026-03-30",
        "had_plan": true,
        "items_done": 2,
        "met_two_of_three": true
      }
    ],
    "headline": "Strong week. Keep the rhythm going.",
    "share_card": {
      "type": "WeeklyRecap",
      "payload": {
        "week_label": "Mar 30 – Apr 5, 2026",
        "consistency_score": 82,
        "current_streak_days": 7,
        "success_days_of_7": 5
      }
    }
  }
}
```

Week boundaries match **`GET /progress/summary`** (ISO Monday–Sunday in the user’s scheduling timezone).

---

## GET `/share-cards/types`

### Response (200)

```json
{
  "data": {
    "types": [
      {
        "id": "DailyWin",
        "display_name": "Daily win",
        "payload_keys": ["date", "headline", "streak_days"]
      },
      {
        "id": "WeeklyRecap",
        "display_name": "Weekly recap",
        "payload_keys": [
          "week_label",
          "consistency_score",
          "current_streak_days",
          "success_days_of_7"
        ]
      }
    ]
  }
}
```

Defined in `config/share_cards.php` (add new card types there).

---

## `POST /challenges`

### Response (201)

```json
{
  "data": {
    "challenge_id": 1,
    "challenge": {
      "id": 1,
      "title": "June consistency",
      "description": "Test",
      "start_date": "2026-06-01",
      "end_date": "2026-06-14",
      "scoring_type": "consistency",
      "status": "active",
      "is_hidden": false,
      "creator_id": 1,
      "participants_count": 1,
      "is_participant": true
    }
  }
}
```

`POST /challenges` is rate-limited (10 creates per user per day in production).

---

## GET `/challenges`

### Response (200)

```json
{
  "data": {
    "challenges": [
      {
        "id": 1,
        "title": "June consistency",
        "start_date": "2026-06-01",
        "end_date": "2026-06-14",
        "participants_count": 12
      }
    ]
  }
}
```

---

## GET `/challenges/{id}`

Same `challenge` object shape as in create response (detail fields + `is_participant` + `is_hidden`).

If the challenge was **hidden** by moderation, only the **creator** (and server admins) receive **200**; everyone else gets **404** (no public listing either).

---

## POST `/challenges/{id}/report`

Report the challenge (spam, abuse, etc.). You cannot report a challenge you created.

### Request (optional body)

```json
{ "reason": "spam" }
```

### Response (201)

```json
{ "data": { "ok": true } }
```

After enough **unique** reporters (default **5**, configurable via `MODERATION_CHALLENGE_REPORTS_TO_HIDE`), the challenge is marked **hidden** (removed from `GET /challenges`). Admins can restore visibility via `POST /admin/challenges/{id}/unhide`.

---

## POST `/challenges/{id}/join`

### Response (200)

```json
{ "data": { "ok": true } }
```

---

## GET `/challenges/{id}/leaderboard`

**403** if the user is not a participant.

### Response (200)

```json
{
  "data": {
    "challenge_id": 1,
    "leaderboard": [
      {
        "user_id": 2,
        "name": "Bob",
        "score": 5,
        "rank": 1,
        "cheers_received": 3
      }
    ]
  }
}
```

`score` = count of local calendar days in the challenge window (from join date onward) with **≥ 2 of 3** `plan_days` completions.

If the viewer has **blocked** another participant (or been blocked), that row’s `name` is returned as **`Member`** (user id is unchanged).

---

## POST `/challenges/{id}/cheers`

### Request

```json
{ "to_user_id": 5 }
```

### Response (201)

```json
{ "data": { "cheer_id": 1 } }
```

**422** if `to_user_id` is yourself or not in the challenge.

**403** if either user has **blocked** the other (either direction).

---

## GET `/challenges/{id}/comments`

### Response (200)

```json
{
  "data": {
    "comments": [
      {
        "id": 1,
        "user_id": 3,
        "body": "Great work everyone",
        "created_at": "2026-06-01T12:00:00+00:00"
      }
    ]
  }
}
```

Hidden comments are omitted. Comments from users you **blocked** or who **blocked you** are also omitted.

---

## POST `/challenges/{id}/comments`

### Response (201)

```json
{ "data": { "comment_id": 1 } }
```

---

## POST `/challenge-comments/{id}/report`

### Response (201)

```json
{ "data": { "ok": true } }
```

After **three distinct reporting users** for the same comment, the comment is marked hidden and disappears from `GET .../comments`.

---

## GET `/me/blocks`

### Response (200)

```json
{
  "data": {
    "blocked_users": [
      { "id": 5, "name": "Sam" }
    ]
  }
}
```

## POST `/me/blocks`

### Request

```json
{ "user_id": 5 }
```

### Response (201)

```json
{ "data": { "ok": true } }
```

**422** if you try to block yourself.

## DELETE `/me/blocks/{userId}`

### Response (200)

```json
{ "data": { "ok": true } }
```

---

## Admin (`users.is_admin`)

These routes require an authenticated user with **`is_admin: true`** (set in the database). **403** otherwise.

### GET `/admin/challenges/hidden`

```json
{
  "data": {
    "challenges": [
      {
        "id": 1,
        "title": "…",
        "creator_id": 2,
        "reports_count": 5,
        "updated_at": "2026-06-01T12:00:00+00:00"
      }
    ]
  }
}
```

### POST `/admin/challenges/{id}/unhide`

```json
{ "data": { "ok": true, "challenge_id": 1 } }
```

---

## POST `/device-tokens`

| Field      | Type   | Values        |
| ---------- | ------ | ------------- |
| `token`    | string | max 512       |
| `platform` | string | `ios`, `android` |

Same token string is **upserted** globally (reassigns to the current user if reused).

### Response (200)

```json
{ "data": { "ok": true } }
```

Push scheduling is not part of this endpoint; it only stores tokens for future notification workers.
This repo includes a scheduler + queued job scaffold (`app:send-scheduled-reminders` + `SendPushNotificationJob`) that will enqueue reminders, but the default push sender is a **null driver** (logs only) until you wire a real provider (FCM/APNs/Expo).
