import type { TextStyle } from 'react-native';

export const fontWeights = {
  regular: '400' as TextStyle['fontWeight'],
  medium: '500' as TextStyle['fontWeight'],
  semibold: '600' as TextStyle['fontWeight'],
  bold: '700' as TextStyle['fontWeight'],
};

/** Base typography scale — combine with theme.colors in components */
export const typographyScale = {
  display: {
    fontSize: 36,
    lineHeight: 42,
    fontWeight: fontWeights.bold,
    letterSpacing: -0.6,
  },
  h1: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: fontWeights.bold,
    letterSpacing: -0.45,
  },
  h2: { fontSize: 22, lineHeight: 28, fontWeight: fontWeights.semibold, letterSpacing: -0.2 },
  h3: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.2,
  },
  h4: { fontSize: 16, lineHeight: 22, fontWeight: fontWeights.semibold },
  body: { fontSize: 16, lineHeight: 24, fontWeight: fontWeights.regular },
  bodySmall: { fontSize: 14, lineHeight: 21, fontWeight: fontWeights.regular },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: fontWeights.regular },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: fontWeights.medium,
    letterSpacing: 0.2,
  },
  overline: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.8,
  },
} as const;
