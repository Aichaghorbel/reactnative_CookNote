import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Badge, Text } from '@/components/atoms';
import { useTheme } from '@/theme';
import { DIFFICULTY_LABELS, type Recipe } from '@/types';

type Props = {
  recipe: Recipe;
  onPress: () => void;
};

export function RecipeCard({ recipe, onPress }: Props) {
  const { colors, spacing, radius } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Recette ${recipe.title}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: spacing.md,
          gap: spacing.sm,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <Text variant="subtitle" numberOfLines={2}>
        {recipe.title}
      </Text>
      <View style={styles.row}>
        <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} tone="neutral" />
        <Text variant="caption" muted>
          {`${recipe.durationMin} min · ${recipe.servings} pers.`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});