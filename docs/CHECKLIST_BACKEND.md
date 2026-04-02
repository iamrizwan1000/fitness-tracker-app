## Backend Checklist (Laravel)

This is the backend-only checklist to keep Laravel implementation aligned with:
- `docs/CONTEXT.md`
- `docs/API_CONTRACT.md`
- `docs/CHECKLIST.md` (master checklist)

Copy this file into the React Native repo too (read-only) so mobile dev always knows backend progress/state.

### Backend setup
- [x] Decide auth approach (Sanctum vs JWT) and document it in `docs/API_CONTRACT.md`
- [x] Configure API versioning (`/api/v1`) routing conventions
- [x] Configure CORS for mobile app (see `config/cors.php` / `MOBILE_APP_ORIGINS`)
- [ ] Configure environments (local/staging/prod) + secrets handling

### Database + models (Milestone A)
- [x] Users: confirm user identifiers (uuid vs int) and timezone storage
- [x] Create `profiles` table (goal, level, equipment, minutes/day, days/week, units, timezone)
- [x] Create `daily_checkins` table
- [x] Create `plan_days` table (plan JSON, date, generation_version, completion flags)
- [x] Create `workout_logs` table (+ workout entries JSON or normalized table)
- [x] Create `habit_logs` table
- [x] Create `focus_sessions` table
- [x] Add indexes for: (user_id, date) on day-based tables

### API contract implementation (Milestone A)
- [x] Implement `POST /auth/register`
- [x] Implement `POST /auth/login`
- [x] Implement `POST /auth/logout`
- [x] Implement password reset endpoints (`/auth/password/forgot`, `/auth/password/reset`)
- [x] Add email verification send + verify + resend endpoints
- [x] Implement `GET /me`
- [x] Implement `PUT /me/profile`
- [x] Implement `POST /daily-checkins`
- [x] Implement `GET /today` (single “home screen” aggregator)
- [x] Implement `POST /today/complete`
- [x] Implement logs:
  - [x] `POST /workout-logs`
  - [x] `POST /habit-logs`
  - [x] `POST /focus-sessions`
- [x] Implement `GET /progress/summary`

### Business rules (Milestone A)
- [x] Define “today” by user timezone
- [x] Define minimum completion criteria for streak:
  - [ ] Option A: any 1 item completed
  - [x] Option B: at least 2 of 3 items completed (recommended)
  - [ ] Option C: all 3 completed
- [x] Implement streak calculation
- [x] Implement weekly consistency score algorithm and document inputs (see `docs/api-response/daily-loop-api-responses.md`)

### Validation + error format
- [x] Standardize response envelope (`{ data: ... }` / `{ error: ... }`)
- [x] Standardize validation error shape (`error.details.fields`)
- [x] Add request validation for every endpoint (daily loop + logs + progress)

### Security & abuse prevention
- [x] Rate limit auth endpoints
- [x] Rate limit write endpoints (`daily-checkins`, logs)
- [x] Challenge spam control: report challenge → auto-hide after threshold; admin unhide; creator can still load hidden challenge
- [x] User blocks: list/block/unblock; filter challenge comments; mask leaderboard names; block cheers between blocked pairs
- [x] Per-user daily limit on `POST /challenges`
- [ ] Ensure token/session storage is secure
- [ ] Add basic audit logging for subscription/entitlements (later)

### Testing
- [x] Feature tests for auth flows
- [x] Feature tests for `/today` (with/without check-in, with/without plan)
- [x] Feature tests for streak + score calculations
- [x] Feature tests for logs endpoints
- [x] Feature tests for engagement (recap, share-cards, challenges, cheers, comments, reports, device tokens)
- [x] Feature tests for trust & safety (challenge reports, blocks, admin moderation)

### Milestone B support (later)
- [x] Weekly recap endpoints (`GET /recap/weekly`)
- [x] Share card type catalog (`GET /share-cards/types`)
- [x] Challenge models + endpoints (create/list/detail/join/leaderboard)
- [x] Cheers + comments + report (hide after 3 reports)
- [x] Device token registration (`POST /device-tokens`) — push delivery still to wire (FCM/APNs + queues)
- [x] Notification scheduling (scheduler + job scaffold; push provider still needed)

### Milestone C support (later)
- [ ] Entitlements model
- [ ] Receipt validation endpoints (Play + Apple)
- [ ] Restore purchase / entitlement refresh endpoint
- [ ] Webhooks / server notifications where applicable

