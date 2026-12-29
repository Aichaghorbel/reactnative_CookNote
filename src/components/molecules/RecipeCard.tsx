import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Badge, Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { useTheme } from '@/theme';
import type { Category, Recipe } from '@/types';

const CARD_EMOJIS: Record<Category, string> = {
  entree: '🥗',
  plat: '🍝',
  dessert: '🍰',
  'petit-dejeuner': '🥐',
  snack: '🥪',
};

type Props = {
  recipe: Recipe;
  onPress: () => void;
  rightAction?: ReactNode;
  footer?: ReactNode;
  isCustom?: boolean;
};

export function RecipeCard({
  recipe,
  onPress,
  rightAction,
  footer,
  isCustom = false,
}: Props) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useTranslation();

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
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.sm,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View style={[styles.topRow, { gap: spacing.sm }]}>
        <View
          style={[
            styles.emojiBadge,
            { backgroundColor: colors.surfaceAlt, borderRadius: radius.md },
          ]}
        >
          <Text style={styles.emoji}>{CARD_EMOJIS[recipe.category]}</Text>
        </View>
        <View style={styles.info}>
          <Text variant="subtitle" numberOfLines={2}>
            {recipe.title}
          </Text>
          <View style={[styles.metaRow, { gap: spacing.sm }]}>
            <Badge label={t.difficulties[recipe.difficulty]} tone="neutral" />
            {isCustom ? <Badge label={t.customBadge} tone="warning" /> : null}
            <Text variant="caption" muted>
              {`⏱ ${recipe.durationMin} min · ${recipe.servings} p.`}
            </Text>
          </View>
        </View>
        {rightAction ?? (
          <Text style={[styles.chevron, { color: colors.primary }]}>›</Text>
        )}
      </View>
      {footer ? (
        <View
          style={[
            styles.footerRow,
            {
              borderTopColor: colors.border,
              paddingTop: spacing.sm,
              gap: spacing.sm,
            },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emojiBadge: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 24,
  },
  info: {
    flex: 1,
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  chevron: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 26,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
  },
});