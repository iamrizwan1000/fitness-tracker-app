# Daily Loop, Logging & Progress — API Responses (Mobile Reference)

Base prefix: `/api/v1`

## Auth header (Sanctum)

All endpoints below require:

```
Authorization: Bearer <token>
```

## Time zones

Day-based fields (`date`, `plan_date`, “today”) use the user’s scheduling time zone: **profile `timezone`**, then **`users.timezone`**, then app default (`UTC` in many setups).

## Field reference (pickers & validation)

| Area | Field | Cardinality | Rules |
| ---- | ----- | ----------- | ----- |
| Daily check-in | `date` | single `Y-m-d` | Required. Not after “today” (user TZ). |
| Daily check-in | `sleep_quality`, `energy`, `stress`, `soreness`, `mood` | single integer or omit | Optional; each **1–5** when present. Omit on a later POST to **keep** the previous value. |
| Daily check-in | `time_available_minutes` | single integer or omit | Optional; **5–300** when present. |
| Daily check-in | `notes` | single string or omit | Optional; max **2000** characters. |
| Today complete | `item_type` | single string | Required: `Workout`, `Habit`, or `Focus`. |
| Workout log | `date` | single `Y-m-d` | Required; not after today (user TZ). |
| Workout log | `duration_minutes` | single integer or omit | Optional; **1–600** when present. |
| Workout log | `entries` | array (≥ 1) | Required. Each object: `exercise` (string, required), `sets` (int **1–50**), `reps` (string), `weight` (string, optional). |
| Habit log | `habit_type` | single string | Required: `Water`, `Steps`, `Protein`, `Posture`. |
| Habit log | `value` | single string or omit | Optional. |
| Habit log | `completed` | boolean or omit | Omit → stored as `false`. |
| Focus session | `minutes` | single integer | Required; **1–480**. |
| Focus session | `completed` | boolean or omit | Omit → stored as `false`. |

**Logging vs plan completion:** `POST /workout-logs`, `POST /habit-logs`, and `POST /focus-sessions` only persist log rows. They do **not** set `plan_days` completion flags; use **`POST /today/complete`** for the home-screen checklist.

## Streak and weekly score (backend rules)

- **Streak (`current_streak_days`)**: Walk **backward from today** (in the user’s time zone). For each day, if a `plan_days` row exists and **at least 2 of 3** completion flags are true (`workout_done`, `habit_done`, `focus_done`), add 1 to the streak; otherwise stop. If there is **no plan row** for that day, the streak stops.
- **Weekly consistency (`consistency_score`, 0–100)**: Current **ISO week** (Monday–Sunday) in the user’s time zone. Count how many of the 7 calendar days have a plan row with **≥ 2 of 3** items complete; `consistency_score = round((that_count / 7) * 100)`.
- **`workouts_completed` / `habit_days_completed` / `focus_sessions_completed`**: Number of days in that week where the corresponding flag is true on `plan_days` (independent of the 2-of-3 rule).

---

## POST `/daily-checkins`

Upserts the check-in for the given `date` (same user + date is one row). If a plan already exists for that date, **plan items are regenerated** from profile + this check-in; **completion flags are not reset**.

### Request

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

- `date` is required (`Y-m-d`). Must not be **after** “today” in the user’s time zone.
- Other fields are optional; omitted fields on a later call **keep their previous values** (same pattern as profile updates).

### Response (201)

```json
{
  "data": {
    "checkin_id": 1
  }
}
```

---

## GET `/today`

Ensures a plan exists for **today** (creates one if missing). Returns check-in (if any), plan, completion, streak, and this week’s consistency score snapshot.

### Response (200)

```json
{
  "data": {
    "date": "2026-03-31",
    "checkin": {
      "id": 1,
      "energy": 3,
      "time_available_minutes": 20
    },
    "plan": {
      "id": 1,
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

- `checkin` is `null` if there is no row for today.
- `plan.items` is always **three** objects (`Workout`, `Habit`, `Focus`) in that order. The example below shows the **JSON shape**; actual `title`, `payload.duration_minutes`, and `payload.exercises` depend on **profile** (goal, equipment, minutes/day) and **today’s check-in** (e.g. `time_available_minutes`, low `energy` → shorter sets / “light” title). Generator version is stored as `rules-v1` on the server.

---

## POST `/today/complete`

Marks one of **today’s** plan slots complete (idempotent: repeating the same type stays done).

### Request

```json
{ "item_type": "Workout" }
```

`item_type`: `Workout` | `Habit` | `Focus`.

### Response (200)

```json
{
  "data": {
    "ok": true,
    "completion": {
      "workout_done": true,
      "habit_done": false,
      "focus_done": false
    }
  }
}
```

---

## POST `/workout-logs`

### Request

```json
{
  "date": "2026-03-31",
  "duration_minutes": 20,
  "entries": [
    { "exercise": "Squat", "sets": 3, "reps": "8-10" },
    { "exercise": "Bench press", "sets": 3, "reps": "8-10", "weight": "60kg" }
  ]
}
```

`date` must not be after today (user time zone). `entries` is required, min one item.

### Response (201)

```json
{
  "data": {
    "workout_log_id": 1
  }
}
```

---

## POST `/habit-logs`

### Request

```json
{
  "date": "2026-03-31",
  "habit_type": "Water",
  "value": "2000ml",
  "completed": true
}
```

`habit_type`: `Water` | `Steps` | `Protein` | `Posture`. If `completed` is omitted, it defaults to `false`.

### Response (201)

```json
{
  "data": {
    "habit_log_id": 1
  }
}
```

---

## POST `/focus-sessions`

### Request

```json
{ "date": "2026-03-31", "minutes": 25, "completed": true }
```

If `completed` is omitted, it defaults to `false`.

### Response (201)

```json
{
  "data": {
    "focus_session_id": 1
  }
}
```

---

## GET `/progress/summary`

### Response (200)

```json
{
  "data": {
    "current_streak_days": 7,
    "week": {
      "start_date": "2026-03-30",
      "end_date": "2026-04-05",
      "workouts_completed": 4,
      "habit_days_completed": 6,
      "focus_sessions_completed": 5,
      "consistency_score": 82
    }
  }
}
```

`start_date` / `end_date` are the Monday and Sunday boundaries of the current week (user time zone).

---

## Validation errors (422)

Same envelope as other modules:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The given data was invalid.",
    "details": {
      "fields": {
        "date": ["Date cannot be in the future."]
      }
    }
  }
}
```

For any request that includes a `date` (`daily-checkins`, `workout-logs`, `habit-logs`, `focus-sessions`), a calendar day **after** the user’s local “today” produces `Date cannot be in the future.` on the `date` field (alongside Laravel’s built-in messages for other rule failures).
