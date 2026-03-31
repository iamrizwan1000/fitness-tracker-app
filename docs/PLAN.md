# Fitness Tracker Mobile App — Full Build Plan

## Product goal
Build a global, mobile-first fitness app that maximizes engagement with a **single daily loop**:

**Daily check-in → 3-item “Today Plan” (workout + habit + focus sprint) → streak/score → weekly recap → challenges (groups + cheers) → share cards**

Monetize via **subscriptions** using **Google Play Billing** and **Apple In-App Purchases** with **regional pricing**.

## Non-negotiable principles (engagement + scope control)
- **One daily action**: the daily check-in is the app’s “home screen.”
- **Three tasks max**: the Today Plan is always a small, doable set of actions.
- **No public open feed in v1**: social is bounded (challenges/groups) to avoid moderation and spam.
- **Offline-friendly**: the user can still complete today’s plan without perfect connectivity.
- **AI is structured**: AI outputs a plan JSON, not an unbounded chatbot experience.

## Platforms and architecture
This repo appears to be a Laravel backend. The full product is two parts:

### 1) Mobile app (client)
- Flutter or React Native (choose one)
- Responsibilities:
  - onboarding + auth
  - daily check-in
  - plan execution UX (workout logging, habit completion, focus timer)
  - local caching/offline mode
  - subscriptions via store SDK
  - push notifications

### 2) Backend API (this repo)
- Laravel API (`/api/v1/...`)
- Responsibilities:
  - authentication + user profile
  - store entitlements (Premium status)
  - plan generation orchestration + plan history
  - challenges/groups + reactions/comments (scoped)
  - analytics events ingestion (optional but recommended)
  - receipt validation endpoints (Play + Apple)
  - admin tooling (later)

### 3) Data store
- Postgres recommended (MySQL works if already used)
- Redis recommended for caching / rate limits / queues

## Milestones (build order)

### Milestone A — Foundation (backend + mobile scaffolding)
**Outcome**: authenticated user can complete daily loop end-to-end with stable data storage.
- Auth (email/password + Apple/Google sign-in optional)
- Onboarding profile
- Daily check-in + Today Plan (static rules-based plan first, AI later)
- Logging (workout/habit/focus) + streak calculation
- Weekly recap summary endpoint

### Milestone B — Engagement engine
**Outcome**: retention + sharing.
- Streak rules + weekly “consistency score”
- Shareable recap cards metadata (mobile renders image)
- Challenges (join/create) + leaderboards
- Reactions (“cheers”) and limited comments inside challenges
- Notification scheduling (check-in + unfinished plan + weekly recap)

### Milestone C — Premium + subscriptions (monetization)
**Outcome**: users can pay and unlock value.
- Store subscription products (monthly/annual)
- Receipt validation + entitlement sync
- Feature gates (free vs premium)
- Regional pricing tiers configured in stores

### Milestone D — AI personalization (advanced)
**Outcome**: plan feels tailored and improves over time.
- Plan generator service that returns **structured JSON**
- Safety constraints (time, soreness, injuries, deload, beginner limits)
- Auto-adjust weekly based on adherence
- “Busy day” 2-minute fallback plan to protect streak

### Milestone E — Advanced features (scale)
Only after retention + conversion are proven.
- Program library expansion (many plans + templates)
- Integrations (Apple Health / Google Fit)
- Nutrition-lite (targets + simple check-ins) → full nutrition later (optional)
- Seasons/ranks for challenges
- Creator marketplace for paid programs/templates (complex, later)
- Public feed / 1:1 messaging only if you invest in moderation + trust & safety

## Feature scope (Basic vs Middle vs Advanced)

### Basic (MVP — must ship first)
- Auth: sign up/in, forgot password
- Onboarding: goal, level, equipment, schedule, units
- Daily check-in (60–90s)
- Today Plan (3 items)
- Workout execution + logging (simple)
- 1 habit tracker (select one at a time)
- Focus timer (Pomodoro-style)
- Streak + weekly recap
- Challenges: join/create + leaderboard
- Reactions (“cheers”) + external share of recap cards
- Reminders: check-in + finish plan

### Middle (V1+)
- More program templates and plan variety
- Auto-progression, deload logic
- Deeper analytics + full history + exports
- Challenge group chat/comments with report/block
- Steps import (Health/Fit) if it helps retention
- Localization (language, units, pricing buckets)

### Advanced (future)
- Full nutrition features (database, barcode)
- CV/form checks (expensive)
- Creator marketplace
- Public feed with moderation tooling
- 1:1 messaging with safety controls

## Subscription model (recommended)

### Products
- **Monthly** + **Annual**
- Optional intro offer:
  - 7-day free trial OR low-cost first week (experiment later)

### Free vs Premium (gating strategy)
Keep Free valuable for retention; Premium unlocks depth and personalization.

**Free**
- Daily check-in + Today Plan
- Basic streak + weekly recap
- Limited program library (starter plans)
- Standard challenges

**Premium**
- Full program library
- Advanced personalization + plan adjustments
- Deeper analytics/history
- Premium challenges (team/special)
- Higher/unlimited AI usage (within fair use)
- Integrations (later)

### Pricing (anchor; stores localize)
- Anchor: **$9.99/month**, **$59.99/year**
- Use store regional pricing tiers for South Asia, LATAM, MENA, etc.

## Social model (cards + reposting)
Avoid an open public feed at launch. Use **bounded social**:
- Shareable cards:
  - Daily Win, Workout Completed, PR/Milestone, Weekly Recap, Challenge Milestone
- In-app sharing:
  - Re-share cards **inside challenge groups** or to friends
  - Reactions: cheers/likes; comments limited + report/block
- External growth:
  - One-tap share to WhatsApp/IG Stories/TikTok (mobile generates the image)

## AI plan generator (how to implement safely)
- AI output must be a strict JSON schema:
  - `workout_task`, `habit_task`, `focus_task`
  - time caps and difficulty
- Inputs:
  - onboarding profile
  - last 7–14 days adherence
  - today’s check-in
- Guardrails:
  - soreness/injury constraints
  - beginner caps + form-safe movement selection
  - deload logic
  - “busy day” fallback
- Store:
  - plan output + inputs hash + generator version for audit/debug

## Data model (high-level)
- Users + Profiles
- DailyCheckIns
- PlanDays (generated plan + completion status)
- WorkoutLogs (exercises, sets, reps, weight, duration)
- HabitLogs (type, target, completion)
- FocusSessions (duration, completion)
- Challenges + Memberships + Reactions + Comments
- Entitlements (premium status + expiry)

## Analytics + ops (required for a real-world app)
- Track funnels:
  - install → onboarding complete → first check-in → day-2 retention → day-7 retention → paywall view → purchase
- Crash reporting
- Rate limiting + abuse prevention
- Privacy policy + terms
- Backups + monitoring

## Definition of done (launch-ready)
- Core loop works reliably and fast (<3 taps to start today plan)
- Offline mode for today plan + logging
- Notifications configurable + respectful
- Challenges don’t devolve into spam (report/block)
- Subscription purchase/restore works on both platforms
- Basic analytics in place to measure retention + conversion

