/**
 * All user-visible static copy. Import from here — do not hardcode UI strings in screens.
 */

import { formatYmdRange } from '../lib/formatDisplayDate';

export type WelcomeSlide = {
  id: string;
  visual: string;
  title: string;
  body: string;
};

export const copy = {
  brand: {
    wordmarkFirst: 'Fit',
    wordmarkSecond: 'Track',
    badge: 'FITNESS STUDIO',
    tagline: 'Move better. Feel stronger.',
  },

  nav: {
    homeTitle: 'Today',
    weeklyRecapTitle: 'Weekly recap',
    challengesTitle: 'Challenges',
    createChallengeTitle: 'New challenge',
    challengeDetailTitle: 'Challenge',
    blockedUsersTitle: 'Blocked people',
    adminHiddenChallengesTitle: 'Hidden challenges',
    tabToday: 'Today',
    tabEngage: 'Engage',
    tabSettings: 'Settings',
    settingsTitle: 'Settings',
    engageHomeTitle: 'Engage',
  },

  settings: {
    appearanceSection: 'Appearance',
    appearanceHint: 'Use System to follow your device, or lock the app to light or dark.',
    modeSystem: 'System',
    modeLight: 'Light',
    modeDark: 'Dark',
    modeSystemSub: 'Match device',
    modeLightSub: 'Bright UI',
    modeDarkSub: 'Dimmed UI',
    accountSection: 'Account',
    signedInAs: (name: string, email: string) => `${name} · ${email}`,
    privacySection: 'Privacy & safety',
    adminSection: 'Administration',
    openBlocked: 'Blocked people',
    openBlockedSub: 'Manage who you have blocked',
    openAdminHidden: 'Hidden challenges',
    openAdminHiddenSub: 'Review reported challenges',
    devSection: 'Developer',
  },

  common: {
    back: 'Back',
    backChevron: '‹',
    goBackA11y: 'Go back',
    cancel: 'Cancel',
    done: 'Done',
  },

  accessibility: {
    skipWelcome: 'Skip introduction',
  },

  errors: {
    connection: 'Something went wrong. Check your connection and API URL.',
    requestFailed: 'Request failed. Check connection and API URL.',
    passwordMismatch: 'Passwords do not match.',
  },

  labels: {
    email: 'Email',
    password: 'Password',
    name: 'Name',
    confirmPassword: 'Confirm password',
    newPassword: 'New password',
    confirmNewPassword: 'Confirm new password',
    resetToken: 'Reset token',
  },

  auth: {
    login: {
      title: 'Welcome back',
      subtitle:
        'Sign in to sync your plan. If you haven’t finished the quick training setup yet, you’ll continue right after this.',
      submit: 'Log in',
      forgotPassword: 'Forgot password?',
      noAccount: 'No account?',
      createOne: 'Create one',
    },
    register: {
      title: 'Create account',
      subtitle:
        'Create your account, then answer a few questions so we can match volume and equipment to you.',
      submit: 'Create account',
      alreadyRegistered: 'Already registered?',
      logIn: 'Log in',
    },
    forgot: {
      titleInProgress: 'Reset password',
      titleDone: 'Check your inbox',
      blurbRequest:
        'We’ll email a reset link if this address is registered.',
      blurbDone:
        'If an account exists for that email, you’ll receive reset instructions shortly. You can also enter a code from your email below.',
      submit: 'Send reset link',
      enterResetCode: 'Enter reset code',
      backToLogin: 'Back to log in',
    },
    reset: {
      titleForm: 'New password',
      titleDone: 'You’re all set',
      subtitleForm: 'Paste the token from your reset email, then choose a new password.',
      subtitleDone: 'Your password was updated. You can log in with the new password.',
      submit: 'Update password',
      backToLogin: 'Back to log in',
      logIn: 'Log in',
    },
  },

  welcome: {
    next: 'Next',
    getStarted: 'Get started',
    skip: 'Skip for now',
    stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
    /** Shown under the primary action — explains sign-in comes before training setup. */
    nextStepHint:
      'Next you’ll sign in or create an account. After that, a short setup tailors your plan (goal, schedule, equipment).',
  },

  welcomeSlides: [
    {
      id: '1',
      visual: '☀️',
      title: 'Start with one daily check-in',
      body:
        'Tell us how you feel in under a minute—sleep, energy, time, and mood—so today’s plan fits your real day.',
    },
    {
      id: '2',
      visual: '✓',
      title: 'Three things. That’s the plan.',
      body:
        'Every day: one workout or recovery block, one habit, one focus sprint. Small enough to finish, big enough to matter.',
    },
    {
      id: '3',
      visual: '🔥',
      title: 'Stay consistent, not perfect',
      body:
        'Build streaks and a weekly consistency score. Join challenges, send cheers, and share wins when you want to.',
    },
  ] satisfies WelcomeSlide[],

  onboarding: {
    /** Aligns with PUT /me/profile and GET /me profile shape in docs/api-response/onboarding-profile-api-responses.md */
    title: 'Your profile',
    stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
    back: 'Back',
    next: 'Continue',
    finish: 'Finish',
    skip: 'Skip setup',
    later: 'You can change this later in Settings.',

    steps: {
      /** Doc “step 1” example: goal + minutes_per_day */
      goalTime: {
        title: 'Goal & daily time',
        body: 'Choose your goal and roughly how many minutes per day you can train.',
        goalLabel: 'Goal',
        minutesLabel: 'Minutes per day',
      },
      /** profile.experience_level on GET /me */
      experience: {
        title: 'Training experience',
        body: 'We’ll scale volume and complexity to match where you are today.',
      },
      /** Doc “step 2” example: equipment, days_per_week, units; timezone from device */
      plan: {
        title: 'Schedule, units & equipment',
        body: 'How many days per week, metric or imperial, and what equipment you can use.',
        daysLabel: 'Days per week',
        unitsLabel: 'Units',
        equipmentLabel: 'Equipment',
      },
      done: {
        title: 'You’re set',
        body: 'We’ll start simple and adapt as you log. Review below, then tap Finish.',
        recapHeading: 'Your profile',
        recapTapHint: 'Tap a row to go back and change your answer.',
      },
    },

    /** Shown on plan step; timezone is still synced from the device. */
    timezoneLine: (tz: string) => `Scheduling uses your device timezone: ${tz}.`,

    /** Human-readable labels for the review screen (tap row to edit). */
    recapLabels: {
      goal: 'Main goal',
      experience_level: 'Experience level',
      minutes_per_day: 'Minutes per day',
      days_per_week: 'Days per week',
      units: 'Units',
      equipment: 'Equipment',
      timezone: 'Timezone',
    } as const,

    /** Shown under timezone on the review screen — row is not tappable. */
    recapTimezoneNote: 'From your device. Sent with your profile; not editable here.',

    recapEdit: 'Edit',

    goalOptions: {
      lose_fat: 'Lose fat',
      build_muscle: 'Build muscle',
      get_stronger: 'Get stronger',
      mobility: 'Mobility',
      general_fitness: 'General fitness',
    },

    equipmentOptions: {
      none: 'No equipment',
      dumbbells: 'Dumbbells',
      bands: 'Bands',
      full_gym: 'Full gym',
      mixed: 'A mix',
    },

    experienceOptions: {
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
    },

    unitsOptions: {
      metric: 'Metric',
      imperial: 'Imperial',
    },
  },

  home: {
    todayHeading: 'Today',
    heroEyebrow: 'YOUR DAY',
    heroGreeting: (name: string) => {
      const first = name.trim().split(/\s+/)[0] || name;
      return `Hi, ${first}`;
    },
    heroSub:
      'Check in once, then finish your three plan cards — move, habit, focus. Small steps stack up.',
    signedInLine: (name: string, email: string) =>
      `Signed in as ${name} (${email}). Daily check-in and Today plan will connect here.`,
    weekLabel: 'This week',
    weekRatio: '0 / 7',
    weekHint: 'Workouts logged — start your streak from the plan tab.',
    /** Live data from GET /progress/summary */
    consistencyValue: (pct: number) => `${pct}%`,
    weekRange: (start: string, end: string) => formatYmdRange(start, end),
    weekBreakdown: (workouts: number, habits: number, focus: number) =>
      `Workout days ${workouts} · Habit days ${habits} · Focus days ${focus}`,
    streakLine: (days: number) =>
      days === 1 ? '1-day streak' : `${days}-day streak`,
    streakDaysLabel: (days: number) => (days === 1 ? 'day' : 'days'),
    planHeading: "Today's plan",
    planIntro: 'Complete each item when you are finished. Optional logs add more detail to your history.',
    planStepOf: (step: number, total: number) => `Step ${step} of ${total}`,
    planFinishedForToday: 'Done',
    planMoreExercises: (n: number) => (n === 1 ? '+1 more exercise' : `+${n} more exercises`),
    planAddDetails: 'Add details',
    /** Short line under the type in each plan card header */
    planCardBlurbWorkout: 'Training block tailored to your day.',
    planCardBlurbHabit: 'A small habit that keeps you consistent.',
    planCardBlurbFocus: 'Quiet, focused work — phones away.',
    noCheckinHint:
      'Add a quick check-in so today’s plan can match how you actually feel.',
    markComplete: 'Mark done',
    doneLabel: 'Done',
    loadTodayError: 'Could not load your day. Pull to refresh or try again.',
    retry: 'Retry',
    logOut: 'Log out',
    /** Shown under the log out action — onboarding runs once per device/account completion, not every sign-in. */
    logOutHint:
      'Signing out returns you to the login screen. Finished training setup stays complete when you come back.',
    themeTools: 'Theme & form tools',
    replayWelcome: 'Replay welcome (dev)',
    closeThemeTools: 'Close theme tools',
    openCheckin: 'Daily check-in',
    checkinCtaSubtitle: 'Sleep, energy, mood · about a minute',
    checkinCardDoneTitle: 'Checked in for today',
    checkinCardDoneSubtitle: 'Tap to update your ratings or notes',
    planSectionEyebrow: 'Your three moves',
    statConsistencyCaption: 'Consistency',
    statStreakCaption: 'Streak',
    planTypeWorkout: 'Workout',
    planTypeHabit: 'Habit',
    planTypeFocus: 'Focus',
    logWorkout: 'Log workout',
    logHabit: 'Log habit',
    logFocus: 'Log focus',
    engagementEyebrow: 'Engagement',
    openWeeklyRecap: 'Weekly recap',
    weeklyRecapCardSub: 'Streak, consistency, and your week in review',
    openChallenges: 'Challenges',
    challengesCardSub: 'Groups, leaderboard, and cheers',
    openBlockedUsers: 'Blocked people',
    blockedUsersCardSub: 'Manage who you have blocked',
    openAdminHiddenChallenges: 'Review hidden challenges',
    adminHiddenChallengesCardSub: 'Admin: unhide after review',
    engageHubEyebrow: 'Engage',
    engageHubTitle: 'Recap & challenges',
    engageHubSub:
      'Your week in review, group challenges, and blocked accounts — open the Engage tab.',
    engageHubCta: 'Open Engage',
    settingsFooterHint: 'Account, appearance, and sign out live in the Settings tab.',
  },

  engagement: {
    recapHeadline: 'Your week',
    recapShare: 'Share summary',
    recapWeekRange: (start: string, end: string) => formatYmdRange(start, end),
    recapStreak: (n: number) => `${n}-day streak`,
    recapSuccessDays: (n: number) => `${n} of 7 strong days`,
    recapDayMet: '2/3+',
    recapDayItems: (n: number) => `${n}/3 items`,
    recapLoadError: 'Could not load recap.',
    recapEmptyDays: 'No day rows yet.',
    challengesEmpty: 'No active challenges right now.',
    challengesLoadError: 'Could not load challenges.',
    challengeParticipants: (n: number) =>
      n === 1 ? '1 participant' : `${n} participants`,
    challengeJoin: 'Join challenge',
    challengeJoined: 'You’re in',
    challengeLoading: 'Loading…',
    leaderboardTitle: 'Leaderboard',
    leaderboardEmpty: 'No scores yet.',
    leaderboardRowMeta: (score: number, cheers: number) =>
      `${score} consistency day${score === 1 ? '' : 's'} · ${cheers} cheer${cheers === 1 ? '' : 's'}`,
    cheer: 'Cheer',
    cheerDone: 'Cheered',
    commentsTitle: 'Comments',
    commentPlaceholder: 'Say something encouraging…',
    postComment: 'Post',
    reportComment: 'Report',
    reportConfirmTitle: 'Report this comment?',
    reportConfirmBody: 'Offensive or spam content helps us keep groups safe.',
    reportSubmit: 'Report',
    createTitleLabel: 'Title',
    createStartLabel: 'Start date',
    createEndLabel: 'End date',
    createDateHint: 'Tap the field to open the calendar',
    createDescriptionLabel: 'Description (optional)',
    createSubmit: 'Create challenge',
    createValidation: 'Title is required.',
    createEndBeforeStart: 'End date must be on or after the start date.',
    shareCardTypesTitle: 'Share card layouts',
    shareCardTypesHint: 'Server catalog for shareable cards (e.g. daily win, weekly recap).',
    recapHadPlan: 'Plan scheduled',
    recapNoPlan: 'No plan that day',
    challengeDetailError: 'Could not load this challenge.',
    joinError: 'Could not join. It may have ended.',
    commentError: 'Could not post comment.',
    cheerError: 'Could not send cheer.',
    reportError: 'Could not submit report.',
    reportChallenge: 'Report challenge',
    reportChallengeConfirmTitle: 'Report this challenge?',
    reportChallengeConfirmBody: 'Spam or abuse reports help moderators hide inappropriate challenges.',
    challengeHiddenFromListing: 'Hidden from public listing (under review).',
    blockUser: 'Block',
    blockUserConfirmTitle: 'Block this person?',
    blockUserConfirmBody: 'You will not see each other’s cheers or comments in challenges.',
    blockError: 'Could not update block.',
    blockedUsersEmpty: 'You have not blocked anyone.',
    blockedUsersLoadError: 'Could not load blocked people.',
    unblock: 'Unblock',
    unblockError: 'Could not unblock.',
    blockedPeopleIntro:
      'Anyone you block here is hidden from your challenge interactions until you unblock them.',
    blockSuccessTitle: 'Person blocked',
    blockSuccessBody: (name: string) =>
      `You blocked ${name}. You can unblock them anytime from this screen or Blocked people.`,
    blockSuccessUnblockNow: 'Unblock now',
    blockSuccessOk: 'OK',
    leaderboardBlockedHint: 'You blocked this person',
    pullToRefresh: 'Pull to refresh',
    manageBlockedLink: 'Blocked people list',
    unblockHint: 'Tap to restore challenge interactions',
    adminHiddenEmpty: 'No hidden challenges.',
    adminHiddenLoadError: 'Could not load hidden challenges.',
    adminHiddenReports: (n: number) => `${n} report${n === 1 ? '' : 's'}`,
    adminUnhide: 'Unhide',
    adminUnhideError: 'Could not unhide challenge.',
  },

  dailyLoop: {
    checkinTitle: 'Check-in',
    checkinHeroTitle: 'How are you today?',
    checkinHeroBody:
      'Tap 1–5 on each row, or skip rows you don’t want to change. Only what you set is sent to the server.',
    checkinFootnote:
      'Empty rows keep your previous scores. Time available and notes are optional.',
    checkinSubtitle:
      'Optional ratings (1–5) and time available update your plan for this date. Omitted fields keep prior values.',
    checkinSave: 'Save check-in',
    checkinSaved: 'Check-in saved',
    sleep: 'Sleep quality',
    energy: 'Energy',
    stress: 'Stress',
    soreness: 'Soreness',
    mood: 'Mood',
    timeAvailable: 'Time available (minutes)',
    timeAvailableHint: '5–300, optional',
    notes: 'Notes',
    notesHint: 'Optional, max 2000 characters',
    clearRating: 'Clear',
    workoutLogTitle: 'Workout log',
    workoutLogSubtitle:
      'Log exercises for your history. You still tap Done on Today to check off the workout card.',
    durationMinutes: 'Duration (minutes)',
    durationHint: '1–600, optional',
    workoutDurationQuick: 'Quick duration',
    workoutRepsQuick: 'Common reps',
    workoutRepsOrCustom: 'Or type your own (e.g. 8–12)',
    exercise: 'Exercise',
    sets: 'Sets',
    reps: 'Reps',
    weight: 'Weight (optional)',
    addExercise: 'Add exercise',
    removeExercise: 'Remove',
    saveWorkoutLog: 'Save workout log',
    habitLogTitle: 'Habit log',
    habitLogSubtitle:
      'Record a habit row for history. Tap Done on Today to check off the habit card.',
    habitType: 'Habit type',
    habitTypePick: 'Pick what you’re logging',
    habitValue: 'Value (optional)',
    habitValuePlaceholder: 'e.g. 2000ml',
    habitValueQuick: 'Quick picks',
    habitValueOrCustom: 'Or type your own',
    habitCompleted: 'Completed',
    habitStatusDone: 'Done',
    habitStatusNotYet: 'Not yet',
    saveHabitLog: 'Save habit log',
    focusMinutesQuick: 'Quick length',
    focusStatusDone: 'Completed session',
    focusStatusNotYet: 'Stopped early',
    workoutExerciseUntitled: 'Tap to add details',
    workoutExercisesManyHint:
      'Tap a compact row to edit that exercise. Add more with less scrolling.',
    workoutCollapseExercise: 'Collapse exercise',
    focusLogTitle: 'Focus session',
    focusLogSubtitle:
      'Log focus minutes for history. Tap Done on Today to check off the focus card.',
    focusMinutes: 'Minutes',
    focusMinutesHint: '1–480',
    focusCompleted: 'Completed session',
    saveFocusLog: 'Save focus session',
    submitError: 'Could not save. Check fields and try again.',
    validationTimeAvailable: 'Time available must be between 5 and 300.',
    validationNotesLength: 'Notes must be at most 2000 characters.',
    validationSets: 'Sets must be between 1 and 50.',
    validationExercise: 'Exercise name is required.',
    validationEntries: 'Add at least one exercise.',
    validationDuration: 'Duration must be between 1 and 600.',
    validationMinutes: 'Minutes must be between 1 and 480.',
  },

  /** Dev-only theme showcase strings */
  dev: {
    themeHeading: 'Theme',
    themeSubTemplate: (mode: string) =>
      `Mode: ${mode} · Edit colors in src/theme/colors.config.ts`,
    modeSystem: 'System',
    modeLight: 'Light',
    modeDark: 'Dark',
    toggle: 'Toggle',
    typography: 'Typography',
    overlineSample: 'OVERLINE',
    headingThreeSample: 'Heading three',
    bodySample: 'Body — default paragraph style.',
    bodySmallSecondary: 'Body small secondary',
    captionMuted: 'Caption muted',
    labelSample: 'Label',
    surfaceCards: 'Surface cards',
    surfaceCardsHint: 'Canvas → elevated / flat / inset (see theme/screenLayout.ts).',
    elevatedLabel: 'Elevated',
    elevatedBody: 'Hero blocks & primary forms.',
    flatLabel: 'Flat',
    flatBody: 'Lists and secondary panels.',
    insetLabel: 'Inset',
    insetBody: 'Quiet grouped stats.',
    buttons: 'Buttons',
    btnPrimary: 'Primary',
    btnSecondary: 'Secondary',
    btnOutline: 'Outline',
    btnGhost: 'Ghost',
    btnLoading: 'Loading',
    formInputs: 'Form inputs',
    emailHint: 'We never sell your data.',
    emailPlaceholder: 'you@example.com',
    passwordPlaceholder: '••••••••',
    notesLabel: 'Notes',
    notesPlaceholder: 'Multiline input…',
    consentLegend: 'Consent',
    consentLabel: 'I agree to the terms',
    radioGroupLabel: 'Pick one',
    radioA: 'Option A',
    radioB: 'Option B',
    switchLabel: 'Push reminders',
    switchDescription: 'High-signal only.',
    fieldErrorLabel: 'With error',
    fieldErrorMessage: 'This field is required.',
    outlinedLabel: 'Outlined (dense)',
    outlinedPlaceholder: 'Settings-style',
  },
} as const;

export const WELCOME_SLIDES: WelcomeSlide[] = [...copy.welcomeSlides];
