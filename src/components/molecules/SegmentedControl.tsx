import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTheme } from '@/theme';

export type SegmentOption<T extends string> = {
  value: T;
  label: string;
};

type Props<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.row,
        { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.xs / 2 },
      ]}
    >
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[
              styles.segment,
              selected ? { backgroundColor: colors.primary } : styles.unselected,
              { borderRadius: radius.md },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: selected ? colors.onPrimary : colors.text },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  segment: {
    flex: 1,
    minHeight: 40,
    justifyContent: 'center',
  },
  unselected: {
    backgroundColor: 'transparent',
  },
  label: {
    fontWeight: '600',
    textAlign: 'center',
  },
});