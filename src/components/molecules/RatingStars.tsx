import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { useTheme } from '@/theme';

const STAR_YELLOW = '#F59E0B';
const STAR_YELLOW_BRIGHT = '#FBBF24';

type Props = {
  rating: number;
  onChange?: (value: number) => void;
  max?: number;
  size?: 'sm' | 'lg';
  centered?: boolean;
};

/** Étoiles épurées sans cadre : seule l'étoile jaune est affichée, cliquable de 1 à 5. */
export function RatingStars({
  rating,
  onChange,
  max = 5,
  size,
  centered = false,
}: Props) {
  const { colors, mode, spacing } = useTheme();
  const { t } = useTranslation();
  const rounded = Math.round(rating);
  const resolvedSize = size ?? (onChange ? 'lg' : 'sm');
  const isLarge = resolvedSize === 'lg';
  const activeColor = mode === 'dark' ? STAR_YELLOW_BRIGHT : STAR_YELLOW;

  return (
    <View
      style={[
        styles.row,
        centered ? styles.centered : undefined,
        { gap: isLarge ? spacing.sm + 4 : 3 },
      ]}
      accessibilityLabel={t.ratingOfLabel(rating, max)}
    >
      {Array.from({ length: max }, (_, index) => {
        const value = index + 1;
        const filled = value <= rounded;
        const star = (
          <Text
            style={[
              isLarge ? styles.starLarge : styles.starSmall,
              {
                color: filled ? activeColor : colors.textMuted,
                opacity: filled ? 1 : 0.35,
              },
            ]}
          >
            {filled ? '★' : '☆'}
          </Text>
        );

        return onChange ? (
          <Pressable
            key={value}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t.starLabel(value)}
            accessibilityState={{ selected: filled }}
            onPress={() => onChange(value)}
            style={({ pressed }) => [
              isLarge ? styles.starHitLarge : styles.starHitSmall,
              {
                opacity: pressed ? 0.65 : 1,
                transform: [{ scale: pressed ? 0.86 : filled ? 1.04 : 1 }],
              },
            ]}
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
    alignItems: 'center',
  },
  centered: {
    justifyContent: 'center',
  },
  starHitLarge: {
    paddingHorizontal: 5,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starHitSmall: {
    padding: 1,
  },
  starLarge: {
    fontSize: 38,
    lineHeight: 42,
  },
  starSmall: {
    fontSize: 17,
    lineHeight: 20,
  },
});
