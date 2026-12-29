import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';
import { Text } from './Text';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  compact?: boolean;
};

export function Chip({
  label,
  selected = false,
  onPress,
  compact = false,
}: Props) {
  const { colors, spacing, radius } = useTheme();
  const isDisabled = onPress === undefined;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        selected ? styles.selectedShadow : styles.defaultShadow,
        {
          minHeight: compact ? 34 : 38,
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
          borderRadius: radius.lg,
          paddingHorizontal: compact ? spacing.sm + 5 : spacing.md,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text
        variant="caption"
        style={[
          styles.label,
          {
            color: selected ? colors.onPrimary : colors.text,
            fontWeight: selected ? '700' : '600',
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    borderWidth: 1,
  },
  defaultShadow: {
    elevation: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
  },
  selectedShadow: {
    elevation: 2,
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 4,
  },
  label: {
    fontWeight: '600',
  },
});