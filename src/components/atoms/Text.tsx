import React from 'react';
import { Text as RNText, TextProps } from 'react-native';
import { useTheme } from '@/theme';

type Props = TextProps & {
  variant?: 'title' | 'subtitle' | 'body' | 'caption';
  muted?: boolean;
};

export function Text({ variant = 'body', muted = false, style, ...rest }: Props) {
  const { colors, typography } = useTheme();
  return (
    <RNText
      style={[typography[variant], { color: muted ? colors.textMuted : colors.text }, style]}
      {...rest}
    />
  );
}