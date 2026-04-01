# Onboarding Profile — API Responses (Mobile Reference)

Base prefix: `/api/v1`

## Auth header (Sanctum)
All endpoints below require:
```
Authorization: Bearer <token>
```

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

