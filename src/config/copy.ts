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
      subtitle: 'Sign in to keep your streak and Today plan on track.',
      submit: 'Log in',
      forgotPassword: 'Forgot password?',
      noAccount: 'No account?',
      createOne: 'Create one',
    },
    register: {
      title: 'Create account',
      subtitle: 'You’ll get a verification email to activate your training log.',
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
    title: 'Quick setup',
    stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
    back: 'Back',
    next: 'Continue',
    finish: 'Finish',
    skip: 'Skip setup',
    later: 'You can change this later in Settings.',

    steps: {
      name: {
        title: 'What should we call you?',
        body: 'A first name is enough. It helps the app feel personal.',
        label: 'Name',
        placeholder: 'e.g. Waqar',
      },
      goal: {
        title: 'What’s your main goal?',
        body: 'We’ll tailor the daily plan to match what you care about most.',
      },
      schedule: {
        title: 'What’s a realistic schedule?',
        body: 'Pick what you can repeat. Consistency beats intensity.',
        daysLabel: 'Days per week',
        minutesLabel: 'Minutes per session',
      },
      equipment: {
        title: 'What equipment do you have?',
        body: 'So we avoid recommending workouts you can’t do.',
      },
      done: {
        title: 'You’re set',
        body: 'We’ll start simple and adapt as you log days.',
      },
    },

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
