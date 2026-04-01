## Backend Checklist (Laravel)

This is the backend-only checklist to keep Laravel implementation aligned with:
- `docs/CONTEXT.md`
- `docs/API_CONTRACT.md`
- `docs/CHECKLIST.md` (master checklist)

Copy this file into the React Native repo too (read-only) so mobile dev always knows backend progress/state.

### Backend setup
- [x] Decide auth approach (Sanctum vs JWT) and document it in `docs/API_CONTRACT.md`
- [x] Configure API versioning (`/api/v1`) routing conventions
- [ ] Configure CORS for mobile app
- [ ] Configure environments (local/staging/prod) + secrets handling

### Database + models (Milestone A)
- [ ] Users: confirm user identifiers (uuid vs int) and timezone storage
- [ ] Create `profiles` table (goal, level, equipment, minutes/day, days/week, units, timezone)
- [ ] Create `daily_checkins` table
- [ ] Create `plan_days` table (plan JSON, date, generation_version, completion flags)
- [ ] Create `workout_logs` table (+ workout entries JSON or normalized table)
- [ ] Create `habit_logs` table
- [ ] Create `focus_sessions` table
- [ ] Add indexes for: (user_id, date) on day-based tables

### API contract implementation (Milestone A)
- [x] Implement `POST /auth/register`
- [x] Implement `POST /auth/login`
- [x] Implement `POST /auth/logout`
- [x] Implement password reset endpoints (`/auth/password/forgot`, `/auth/password/reset`)
- [x] Add email verification send + verify + resend endpoints
- [x] Implement `GET /me`
- [x] Implement `PUT /me/profile`
- [ ] Implement `POST /daily-checkins`
- [ ] Implement `GET /today` (single “home screen” aggregator)
- [ ] Implement `POST /today/complete`
- [ ] Implement logs:
  - [ ] `POST /workout-logs`
  - [ ] `POST /habit-logs`
  - [ ] `POST /focus-sessions`
- [ ] Implement `GET /progress/summary`

### Business rules (Milestone A)
- [ ] Define “today” by user timezone
- [ ] Define minimum completion criteria for streak:
  - [ ] Option A: any 1 item completed
  - [ ] Option B: at least 2 of 3 items completed (recommended)
  - [ ] Option C: all 3 completed
- [ ] Implement streak calculation
- [ ] Implement weekly consistency score algorithm and document inputs

### Validation + error format
- [ ] Standardize response envelope (`{ data: ... }` / `{ error: ... }`)
- [ ] Standardize validation error shape (`error.details.fields`)
- [ ] Add request validation for every endpoint

### Security & abuse prevention
- [ ] Rate limit auth endpoints
- [ ] Rate limit write endpoints (`daily-checkins`, logs)
- [ ] Ensure token/session storage is secure
- [ ] Add basic audit logging for subscription/entitlements (later)

### Testing
- [ ] Feature tests for auth flows
- [ ] Feature tests for `/today` (with/without check-in, with/without plan)
- [ ] Feature tests for streak + score calculations
- [ ] Feature tests for logs endpoints

### Milestone B support (later)
- [ ] Weekly recap endpoints
- [ ] Challenge models + endpoints (create/join/leaderboard)
- [ ] Reactions + comments + report/block
- [ ] Notification scheduling (queues + jobs)

### Milestone C support (later)
- [ ] Entitlements model
- [ ] Receipt validation endpoints (Play + Apple)
- [ ] Restore purchase / entitlement refresh endpoint
- [ ] Webhooks / server notifications where applicable

