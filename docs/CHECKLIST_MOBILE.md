## Mobile Checklist (React Native)

This is the mobile-only checklist to keep the React Native implementation aligned with:
- `docs/CONTEXT.md`
- `docs/API_CONTRACT.md`
- `docs/CHECKLIST.md` (master checklist)

Copy this file into the React Native repo and update it there as mobile work is completed.

### App setup
- [ ] Decide platform scope: Android-first vs Android+iOS
- [ ] Create React Native app project
- [ ] Configure environments (dev/staging/prod) + base API URL switching
- [ ] Add secure storage for auth token (Keychain/Keystore)
- [ ] Add networking layer (API client + interceptors)

### Navigation + screens (Milestone A)
- [ ] Auth screens:
  - [ ] Register
  - [ ] Login
  - [ ] Forgot password
  - [ ] Reset password (if in-app)
- [ ] Onboarding:
  - [ ] Goal, level, equipment, minutes/day, days/week, units, timezone
  - [ ] Save profile via `PUT /me/profile`
- [ ] Home (Today):
  - [ ] Call `GET /today`
  - [ ] Display check-in status + Today Plan items + completion
  - [ ] “Complete item” actions via `POST /today/complete`
- [ ] Daily check-in:
  - [ ] Form UI + validation
  - [ ] Submit via `POST /daily-checkins`
- [ ] Workout:
  - [ ] Workout execution view + timer
  - [ ] Quick logging UI → `POST /workout-logs`
- [ ] Habit:
  - [ ] Habit selection (Water/Steps/Protein/Posture)
  - [ ] One-tap completion/logging → `POST /habit-logs`
- [ ] Focus:
  - [ ] Focus timer (Pomodoro style)
  - [ ] Log completion → `POST /focus-sessions`
- [ ] Progress:
  - [ ] Summary view via `GET /progress/summary`
  - [ ] Streak + weekly consistency score UI
- [ ] Settings:
  - [ ] Units + timezone
  - [ ] Notifications toggles
  - [ ] Subscription entry point (later)

### Offline-first behavior
- [ ] Cache `GET /today` result locally
- [ ] Allow completing items offline (queue requests)
- [ ] Sync queued writes when back online
- [ ] Handle conflict rules (server source-of-truth, last-write-wins where safe)

### Error handling UX
- [ ] Global error mapping for API `{ error: { code, message, details } }`
- [ ] Show field-level validation errors from `error.details.fields`
- [ ] Retry strategy for network errors

### Engagement (Milestone B)
- [ ] Weekly recap cards:
  - [ ] Render card images from recap payload
  - [ ] Share sheet (WhatsApp/IG Stories/TikTok)
- [ ] Challenges UI:
  - [ ] Join/create challenges
  - [ ] Leaderboard
  - [ ] Cheers/reactions + limited comments (with report/block)
- [ ] Notifications:
  - [ ] Permission flow
  - [ ] Local scheduling strategy or backend-driven push integration

### Subscriptions (Milestone C)
- [ ] Integrate Google Play Billing + Apple IAP
- [ ] Products: monthly + annual
- [ ] Purchase flow + restore purchases flow
- [ ] Gate Premium features (UI + server entitlement)
- [ ] Show regional pricing (store-managed)

### QA / release readiness
- [ ] Analytics events for funnel steps (onboarding, check-in, completion, paywall)
- [ ] Crash reporting
- [ ] Performance checks for Home screen (fast load)
- [ ] App store assets (screenshots, description) (later)

