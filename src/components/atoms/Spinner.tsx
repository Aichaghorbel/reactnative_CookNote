import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { Text } from './Text';

type Props = {
  label?: string;
};

export function Spinner({ label = 'Chargement…' }: Props) {
  const { colors, spacing } = useTheme();

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={[styles.box, { gap: spacing.sm, padding: spacing.md }]}
    >
      <ActivityIndicator size="large" color={colors.primary} />
      <Text variant="caption" muted>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});