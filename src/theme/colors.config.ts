/**
 * FitTrack palette — “calm canvas + confident action color” (common pattern in top fitness UIs:
 * neutral base, one clear primary for progress/CTA, warm accent for highlights—without cloning any brand).
 * All UI reads colors via theme hooks only.
 */

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  /** Quiet panels (stats, inset cards) — neutral, not heavy gray-on-gray. */
  surfaceSoft: string;
  border: string;
  borderStrong: string;
  primary: string;
  primaryPressed: string;
  primaryMuted: string;
  onPrimary: string;
  secondary: string;
  secondaryPressed: string;
  secondaryMuted: string;
  onSecondary: string;
  success: string;
  successMuted: string;
  warning: string;
  warningMuted: string;
  danger: string;
  dangerMuted: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  /** Classic outlined fields; often same as inputFill in light mode */
  inputBackground: string;
  /** “Floating” filled fields — slightly lifted from canvas / card */
  inputFill: string;
  inputBorder: string;
  inputBorderFocused: string;
  inputPlaceholder: string;
  focusRing: string;
  switchTrackOff: string;
  switchTrackOn: string;
  switchThumb: string;
  checkboxRadioBorder: string;
  checkboxRadioSelected: string;
  overlay: string;
  scrim: string;
  accent: string;
  accentPressed: string;
  accentMuted: string;
  onAccent: string;
};

export const colorsConfig: Record<'light' | 'dark', ThemeColors> = {
  light: {
    background: '#F2F5F4',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    surfaceSoft: '#E8EFEC',
    border: '#DFE6E3',
    borderStrong: '#C5CEC9',

    /** Deep teal — reads as “active / health” without default blue */
    primary: '#2C6F5F',
    primaryPressed: '#245A4D',
    primaryMuted: '#D4EBE4',
    onPrimary: '#FAFFFD',

    secondary: '#5C6D68',
    secondaryPressed: '#4D5C57',
    secondaryMuted: '#EEF2F1',
    onSecondary: '#FAFFFD',

    /** Warm coral — streaks, links, secondary CTAs (energy vs. calm primary) */
    accent: '#C4614A',
    accentPressed: '#A8523E',
    accentMuted: '#F5E6E2',
    onAccent: '#FAFFFD',

    success: '#3D8F5C',
    successMuted: '#DCF0E4',
    warning: '#B8892E',
    warningMuted: '#F7EFD9',
    danger: '#B54A42',
    dangerMuted: '#F8E8E6',

    textPrimary: '#1A221F',
    textSecondary: '#4A5753',
    textMuted: '#6B7773',
    textInverse: '#FAFFFD',

    inputBackground: '#FFFFFF',
    inputFill: '#FFFFFF',
    inputBorder: '#C5CCC8',
    inputBorderFocused: '#2F7A68',
    inputPlaceholder: '#8F9894',
    focusRing: '#7EC4B0',

    switchTrackOff: '#D4CFC6',
    switchTrackOn: '#2F7A68',
    switchThumb: '#FFFFFF',

    checkboxRadioBorder: '#6D7F7A',
    checkboxRadioSelected: '#2F7A68',

    overlay: 'rgba(28, 36, 33, 0.38)',
    scrim: 'rgba(28, 36, 33, 0.55)',
  },
  dark: {
    background: '#0C100E',
    surface: '#141B18',
    surfaceElevated: '#1A2320',
    surfaceSoft: '#1E2925',
    border: '#2A3430',
    borderStrong: '#3D4843',

    primary: '#5DD4B0',
    primaryPressed: '#4AB89A',
    primaryMuted: '#16362E',
    onPrimary: '#061210',

    secondary: '#8BA99E',
    secondaryPressed: '#759184',
    secondaryMuted: '#222C29',
    onSecondary: '#061210',

    accent: '#F0A090',
    accentPressed: '#E08878',
    accentMuted: '#3D2823',
    onAccent: '#061210',

    success: '#6DDCA0',
    successMuted: '#15241C',
    warning: '#E8C86A',
    warningMuted: '#2C2610',
    danger: '#F09088',
    dangerMuted: '#3A1815',

    textPrimary: '#EEF4F1',
    textSecondary: '#A8B5AF',
    textMuted: '#6E7A75',
    textInverse: '#061210',

    inputBackground: '#161D1A',
    inputFill: '#222C29',
    inputBorder: '#3A4540',
    inputBorderFocused: '#5DD4B0',
    inputPlaceholder: '#6E7A75',
    focusRing: '#3D9D7E',

    switchTrackOff: '#2F3834',
    switchTrackOn: '#4AB89A',
    switchThumb: '#EEF4F1',

    checkboxRadioBorder: '#A8B5AF',
    checkboxRadioSelected: '#5DD4B0',

    overlay: 'rgba(0, 0, 0, 0.45)',
    scrim: 'rgba(0, 0, 0, 0.68)',
  },
};

export type ColorSchemeName = keyof typeof colorsConfig;
