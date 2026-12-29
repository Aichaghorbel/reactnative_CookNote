import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { Text } from './Text';

type Props = {
  label: string;
  tone?: 'neutral' | 'success' | 'warning';
};

export function Badge({ label, tone = 'neutral' }: Props) {
  const { colors, spacing, radius } = useTheme();

  const palette = {
    neutral: { bg: colors.surfaceAlt, fg: colors.primary },
    success: { bg: colors.success, fg: colors.onSuccess },
    warning: { bg: colors.warning, fg: colors.onWarning },
  }[tone];

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: palette.bg,
          borderRadius: radius.sm,
          paddingHorizontal: spacing.sm + 2,
          paddingVertical: spacing.xs,
        },
      ]}
    >
      <Text variant="caption" style={[styles.label, { color: palette.fg }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
  },
  label: {
    fontWeight: '600',
  },
});