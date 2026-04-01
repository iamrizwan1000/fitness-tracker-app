## Fitness Tracker App — Checklist

This checklist tracks the plan in `PLAN.md`. Checkboxes will be updated as work is completed.

### Decisions
- [x] **Mobile-first payments**: use Google Play Billing + Apple IAP
- [x] **Core engagement loop**: check-in → 3-item plan → streak/score → recap → challenges
- [x] **Social scope v1**: bounded social (challenge groups + cheers + share cards), no public feed
- [x] **Subscription anchor pricing**: $9.99/mo, $59.99/yr + store regional pricing tiers
- [ ] **Platforms**: Android-first vs Android+iOS
- [ ] **Mobile stack**: Flutter vs React Native
- [ ] **Backend hosting plan**: where Laravel API will run (and DB/Redis)

### Milestone A — Foundation (core loop end-to-end)
- [x] Backend: API scaffold (`/api/v1`) + versioning approach
- [x] Backend: auth (email/password), password reset
- [x] Backend: profile onboarding endpoints
- [ ] Backend: daily check-in endpoints
- [ ] Backend: plan storage + retrieval (Today Plan)
- [ ] Backend: logging endpoints (workout/habit/focus)
- [ ] Backend: streak + consistency score calculation
- [ ] Mobile: auth screens + token storage
- [ ] Mobile: onboarding flow
- [ ] Mobile: daily check-in UI
- [ ] Mobile: Today Plan UI (3 items)
- [ ] Mobile: workout execution + quick logging
- [ ] Mobile: habit completion UI (one habit)
- [ ] Mobile: focus timer UI
- [ ] Mobile: progress screen (streak + weekly recap)

### Milestone B — Engagement engine
- [ ] Weekly recap endpoints (summary)
- [ ] Card system: define card types + payloads (Daily Win, Workout, PR, Weekly Recap, Challenge Milestone)
- [ ] Mobile: render share cards (image generation) + share sheet
- [ ] Challenges: create/join challenge
- [ ] Challenges: leaderboards (consistency-based)
- [ ] Social: reactions/cheers inside challenges
- [ ] Social: limited comments + report/block (minimum safety)
- [ ] Notifications: check-in reminder
- [ ] Notifications: unfinished plan reminder
- [ ] Notifications: weekly recap reminder

### Milestone C — Subscriptions (monetization)
- [ ] Define Premium gates (exact free vs premium behavior)
- [ ] Google Play Billing integration (mobile)
- [ ] Apple IAP integration (mobile)
- [ ] Backend: entitlement model + syncing
- [ ] Backend: receipt validation (Play purchase token validation)
- [ ] Backend: receipt validation (Apple receipt / transaction validation)
- [ ] Restore purchases flow (both platforms)
- [ ] Regional pricing tiers configured in stores

### Milestone D — AI personalization
- [ ] Define strict plan JSON schema (workout/habit/focus)
- [ ] Rules/guardrails (time caps, soreness/injury, beginner limits, deload)
- [ ] Plan generator service (structured output only)
- [ ] Adherence-aware adjustments (weekly)
- [ ] “Busy day” 2-minute fallback plan
- [ ] Store generator versioning + audit trail

### Milestone E — Advanced features (after retention + conversion)
- [ ] Program library expansion + templates
- [ ] Auto-progression + deload cycles (more advanced)
- [ ] Apple Health / Google Fit integration
- [ ] Nutrition-lite (targets + simple check-ins)
- [ ] Seasons/ranks for challenges
- [ ] Creator marketplace (sell programs/templates)
- [ ] Public feed (only with moderation tooling)
- [ ] 1:1 messaging (only with moderation + safety controls)

### Real-world readiness (required)
- [ ] Analytics: funnel events (install→onboard→check-in→day2/day7→paywall→purchase)
- [ ] Crash reporting
- [ ] Rate limiting + abuse prevention
- [ ] Privacy policy + terms (store requirement)
- [ ] Backups + monitoring
- [ ] Basic admin tools (users, flags/reports, challenges)

