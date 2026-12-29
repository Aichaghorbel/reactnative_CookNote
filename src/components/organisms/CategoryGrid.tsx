import React, { ReactElement } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { useTheme } from '@/theme';
import { CATEGORIES, type Category } from '@/types';

const CATEGORY_ITEMS: Category[] = [...CATEGORIES];

export const CATEGORY_EMOJIS: Record<Category, string> = {
  entree: '🥗',
  plat: '🍝',
  dessert: '🍰',
  'petit-dejeuner': '🥐',
  snack: '🥪',
};

type Props = {
  onPressCategory: (category: Category) => void;
  ListHeaderComponent?: ReactElement;
};

export function CategoryGrid({ onPressCategory, ListHeaderComponent }: Props) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useTranslation();

  return (
    <FlatList
      data={CATEGORY_ITEMS}
      numColumns={2}
      ListHeaderComponent={ListHeaderComponent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      keyExtractor={category => category}
      columnWrapperStyle={{ gap: spacing.sm }}
      contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.md }}
      renderItem={({ item, index }) => {
        const isLastOdd =
          CATEGORY_ITEMS.length % 2 === 1 && index === CATEGORY_ITEMS.length - 1;

        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.categories[item]}
            onPress={() => onPressCategory(item)}
            style={({ pressed }) => [
              styles.tile,
              isLastOdd ? styles.tileRow : styles.tileSquare,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.md,
                gap: spacing.sm,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            {isLastOdd ? (
              <>
                <View
                  style={[
                    styles.iconBadge,
                    { backgroundColor: colors.surfaceAlt, borderRadius: radius.md },
                  ]}
                >
                  <Text style={styles.emoji}>{CATEGORY_EMOJIS[item]}</Text>
                </View>
                <Text
                  variant="body"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                  style={[styles.label, styles.labelRow]}
                >
                  {t.categories[item]}
                </Text>
                <Text style={[styles.chevron, { color: colors.primary }]}>
                  ›
                </Text>
              </>
            ) : (
              <>
                <View style={styles.topRow}>
                  <View
                    style={[
                      styles.iconBadge,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderRadius: radius.md,
                      },
                    ]}
                  >
                    <Text style={styles.emoji}>{CATEGORY_EMOJIS[item]}</Text>
                  </View>
                  <Text style={[styles.chevron, { color: colors.primary }]}>
                    ›
                  </Text>
                </View>
                <Text
                  variant="body"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                  style={[styles.label, styles.labelSquare]}
                >
                  {t.categories[item]}
                </Text>
              </>
            )}
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  tileSquare: {
    minHeight: 96,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  tileRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
  },
  topRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBadge: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 22,
  },
  label: {
    fontWeight: '700',
  },
  labelSquare: {
    width: '100%',
  },
  labelRow: {
    flex: 1,
  },
  chevron: {
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 24,
  },
});