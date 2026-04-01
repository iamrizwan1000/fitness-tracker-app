/**
 * All user-visible static copy. Import from here — do not hardcode UI strings in screens.
 */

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
  },

  common: {
    back: 'Back',
    backChevron: '‹',
    goBackA11y: 'Go back',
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
      'Small steps stack up. Your check-ins and workouts will show up here as you build the habit.',
    signedInLine: (name: string, email: string) =>
      `Signed in as ${name} (${email}). Daily check-in and Today plan will connect here.`,
    weekLabel: 'This week',
    weekRatio: '0 / 7',
    weekHint: 'Workouts logged — start your streak from the plan tab.',
    logOut: 'Log out',
    /** Shown under the log out action — onboarding runs once per device/account completion, not every sign-in. */
    logOutHint:
      'Signing out returns you to the login screen. Finished training setup stays complete when you come back.',
    themeTools: 'Theme & form tools',
    replayWelcome: 'Replay welcome (dev)',
    closeThemeTools: 'Close theme tools',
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
