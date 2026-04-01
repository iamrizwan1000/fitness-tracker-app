import React from 'react';
import type { TextProps } from 'react-native';
import { AppText, type AppTextVariant } from './AppText';

export type HeadingLevel = 'display' | 'h1' | 'h2' | 'h3' | 'h4';

export type HeadingProps = TextProps & {
  level?: HeadingLevel;
};

const LEVEL_TO_VARIANT: Record<HeadingLevel, AppTextVariant> = {
  display: 'display',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
};

export function Heading({ level = 'h1', style, children, ...rest }: HeadingProps) {
  return (
    <AppText
      variant={LEVEL_TO_VARIANT[level]}
      accessibilityRole="header"
      style={style}
      {...rest}>
      {children}
    </AppText>
  );
}
