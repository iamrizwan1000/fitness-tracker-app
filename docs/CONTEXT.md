# App Context (Source of Truth)

This file is the shared product context for **both** projects:
- Backend: this Laravel repo
- Mobile: separate React Native repo

Copy this file into the mobile repo unchanged to keep both codebases aligned.

## Product summary
A global fitness app built around a single daily engagement loop:

**Daily check-in → 3-item Today Plan (workout + 1 habit + 1 focus sprint) → complete → streak/score → weekly recap → challenges + cheers → shareable cards**

## Target outcomes
- Make it effortless to know **what to do today** (3 items max).
- Keep users coming back via **streaks, consistency score, weekly recaps, and challenges**.
- Monetize sustainably via **subscriptions** (mobile-first via app stores).

## Non-negotiables
- **One daily action**: daily check-in is the primary entry point.
- **Small plan**: Today Plan is always 3 items (or fewer).
- **Bounded social**: challenges/groups with cheers; no public open feed in v1.
- **Structured AI**: AI generates a strict plan payload (not a freeform chat).
- **Respectful notifications**: configurable, minimal, high-signal.

## Social + sharing model
- In-app social is limited to:
  - challenges (join/create)
  - leaderboards (consistency-based)
  - cheers/reactions
  - limited comments (with report/block)
- External growth:
  - shareable recap cards (WhatsApp/IG Stories/TikTok)

## Subscription model (anchor)
- Mobile-first subscriptions via:
  - **Google Play Billing** (Android)
  - **Apple In-App Purchases** (iOS)
- Products:
  - Monthly + Annual
- Anchor pricing:
  - **$9.99/month**, **$59.99/year**
- Use store **regional pricing tiers** (same features; localized prices).

## Feature gates (high level)
**Free**
- Daily check-in + Today Plan
- Basic streak + weekly recap
- Limited starter programs
- Standard challenges

**Premium**
- Full program library
- Advanced personalization (adherence-aware adjustments)
- Deeper analytics + full history
- Premium challenges (team/special)
- Higher/unlimited AI usage (within fair use)

## Key definitions
- **Daily check-in**: short inputs (sleep/energy/stress/time/soreness/mood) used to tailor today’s plan.
- **Today Plan**: exactly 3 actionable tasks:
  1) workout/recovery
  2) one habit
  3) one focus sprint
- **Streak**: consecutive days user completes minimum criteria (defined in `API_CONTRACT.md`).
- **Consistency score**: weekly score used for leaderboards and recaps.
- **Weekly recap**: summary card and analytics for the week.

## Repos alignment rules
- `PLAN.md` and `CHECKLIST.md` must exist in both repos and stay in sync.
- `API_CONTRACT.md` defines the contract; backend and mobile must implement it as written.

