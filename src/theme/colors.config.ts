/**
 * FitTrack palette — “calm canvas + confident action color” (common pattern in top fitness UIs:
 * neutral base, one clear primary for progress/CTA, warm accent for highlights—without cloning any brand).
 * All UI reads colors via theme hooks only.
 */

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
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
    background: '#EFECE6',
    surface: '#F8F6F2',
    surfaceElevated: '#FFFFFF',
    border: '#E0DBD3',
    borderStrong: '#C9C2B8',

    /** Deep teal — reads as “active / health” without default blue */
    primary: '#2F7A68',
    primaryPressed: '#256658',
    primaryMuted: '#D4EBE4',
    onPrimary: '#FAFFFD',

    secondary: '#6D7F7A',
    secondaryPressed: '#5A6A66',
    secondaryMuted: '#E6EAE8',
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

    textPrimary: '#1C2421',
    textSecondary: '#4A5450',
    textMuted: '#7D8782',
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
    background: '#0D1210',
    surface: '#161D1A',
    surfaceElevated: '#1E2824',
    border: '#2A3430',
    borderStrong: '#3A4540',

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
