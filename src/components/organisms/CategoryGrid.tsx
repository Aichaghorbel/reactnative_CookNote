import React, { ReactElement } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/atoms';
import { useTheme } from '@/theme';
import { CATEGORIES, CATEGORY_LABELS, type Category } from '@/types';

const CATEGORY_ITEMS: Category[] = [...CATEGORIES];

type Props = {
  onPressCategory: (category: Category) => void;
  ListHeaderComponent?: ReactElement;
};

export function CategoryGrid({ onPressCategory, ListHeaderComponent }: Props) {
  const { colors, spacing, radius } = useTheme();

  return (
    <FlatList
      data={CATEGORY_ITEMS}
      numColumns={2}
      ListHeaderComponent={ListHeaderComponent}
      keyboardShouldPersistTaps="handled"
      keyExtractor={category => category}
      columnWrapperStyle={{ gap: spacing.sm }}
      contentContainerStyle={{ gap: spacing.sm }}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Catégorie ${CATEGORY_LABELS[item]}`}
          onPress={() => onPressCategory(item)}
          style={({ pressed }) => [
            styles.tile,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.md,
              padding: spacing.md,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Text variant="subtitle">{CATEGORY_LABELS[item]}</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: 80,
    justifyContent: 'center',
    borderWidth: 1,
  },
});