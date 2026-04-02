# Onboarding Profile — API Responses (Mobile Reference)

Base prefix: `/api/v1`

## Auth header (Sanctum)
All endpoints below require:
```
Authorization: Bearer <token>
```

## Field reference (pickers & validation)

All profile fields below are **single values** (one string or one integer per field), not arrays.

| Field | JSON type | Allowed / range | Notes |
| ----- | --------- | ---------------- | ----- |
| `goal` | string | `FatLoss`, `MuscleGain`, `Energy` | Optional on each request; omit to keep previous value. |
| `experience_level` | string | `Beginner`, `Intermediate`, `Advanced` | Same merge semantics. |
| `equipment` | string | `None`, `Home`, `Gym` | Same. |
| `minutes_per_day` | integer | `5`–`300` | Same. |
| `days_per_week` | integer | `1`–`7` | Same. |
| `units` | string | `Metric`, `Imperial` | Same. |
| `timezone` | string | Any **IANA** identifier (e.g. `Asia/Karachi`, `America/New_York`) | Validated against PHP’s timezone list. When you **send** this field, the API also updates `users.timezone` for the current user so “today” and other day logic stay aligned even when only the user row is considered. |

Responses echo whatever is stored; fields that were never set may appear as JSON `null` until filled in.

## GET `/me`
Returns the current user and profile (if it exists).

### Response (200) — profile not created yet
```json
{
  "data": {
    "user": {
      "id": 1,
      "name": "Jane",
      "email": "jane@example.com"
    },
    "profile": null
  }
}
```

### Response (200) — profile exists
```json
{
  "data": {
    "user": {
      "id": 1,
      "name": "Jane",
      "email": "jane@example.com"
    },
    "profile": {
      "goal": "FatLoss",
      "experience_level": "Beginner",
      "equipment": "Home",
      "minutes_per_day": 20,
      "days_per_week": 4,
      "units": "Metric",
      "timezone": "Asia/Karachi"
    }
  }
}
```

## PUT `/me/profile`
Creates or updates the onboarding profile.

### Notes
- You can send fields **step-by-step**.
- Fields you don’t send are not cleared (we keep the previously saved value).
- Sending **`timezone`** updates both the profile and the authenticated user’s **`users.timezone`** (see field table above).

### Example request (step 1)
```json
{
  "goal": "FatLoss",
  "minutes_per_day": 20
}
```

### Example response (200)
```json
{
  "data": {
    "profile": {
      "goal": "FatLoss",
      "experience_level": null,
      "equipment": null,
      "minutes_per_day": 20,
      "days_per_week": null,
      "units": null,
      "timezone": null
    }
  }
}
```

### Example request (step 2)
```json
{
  "equipment": "Home",
  "days_per_week": 4,
  "units": "Metric",
  "timezone": "Asia/Karachi"
}
```

### Example response (200)
```json
{
  "data": {
    "profile": {
      "goal": "FatLoss",
      "experience_level": null,
      "equipment": "Home",
      "minutes_per_day": 20,
      "days_per_week": 4,
      "units": "Metric",
      "timezone": "Asia/Karachi"
    }
  }
}
```

## Validation errors (422)
Uses the standard validation envelope:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The given data was invalid.",
    "details": {
      "fields": {
        "goal": ["The selected goal is invalid."]
      }
    }
  }
}
```

