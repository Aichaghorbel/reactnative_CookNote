import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTheme } from '@/theme';

type Props = {
  rating: number;
  onChange?: (value: number) => void;
  max?: number;
};

export function RatingStars({ rating, onChange, max = 5 }: Props) {
  const { colors, spacing } = useTheme();
  const rounded = Math.round(rating);

  return (
    <View style={[styles.row, { gap: spacing.xs }]} accessibilityLabel={`Note ${rating} sur ${max}`}>
      {Array.from({ length: max }, (_, index) => {
        const value = index + 1;
        const filled = value <= rounded;
        const star = (
          <Text variant="subtitle" style={{ color: filled ? colors.warning : colors.border }}>
            {filled ? '★' : '☆'}
          </Text>
        );

        return onChange ? (
          <Pressable
            key={value}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`${value} étoile${value > 1 ? 's' : ''}`}
            onPress={() => onChange(value)}
          >
            {star}
          </Pressable>
        ) : (
          <View key={value}>{star}</View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
});