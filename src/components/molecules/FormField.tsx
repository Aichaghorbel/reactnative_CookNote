import React, { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { Input, Text } from '@/components/atoms';
import { useTheme } from '@/theme';

type Props = ComponentProps<typeof Input> & {
  label: string;
};

export function FormField({ label, ...inputProps }: Props) {
  const { colors, spacing } = useTheme();

  return (
    <View style={{ gap: spacing.xs }}>
      <Text variant="caption" style={[styles.label, { color: colors.textMuted }]}>
        {label}
      </Text>
      <Input accessibilityLabel={label} {...inputProps} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontWeight: '600',
  },
});