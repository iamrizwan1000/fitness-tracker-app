import { Easing } from 'react-native';

/** System-style ease (close to iOS default / Material standard). */
export const easeStandard = Easing.bezier(0.25, 0.1, 0.25, 1);

/** Softer finish for opacity-only moves. */
export const easeFade = Easing.out(Easing.cubic);

export const motionDuration = {
  /** Welcome ↔ app shell */
  shellEnter: 400,
  crossfadeOut: 280,
  crossfadeIn: 360,
  /** Post-auth: loading / auth / wizard / main */
  contentEnter: 380,
  /** Setup wizard step */
  stepSlide: 300,
  stepFade: 250,
  /** Welcome carousel */
  welcomeSlide: 280,
} as const;
