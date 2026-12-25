import React, { ReactElement, useCallback } from 'react';
import { FlatList, ListRenderItem, View } from 'react-native';
import { RecipeCard } from '@/components/molecules';
import { useTheme } from '@/theme';
import type { Recipe } from '@/types';

type Props = {
  recipes: Recipe[];
  onPressRecipe: (recipe: Recipe) => void;
  ListHeaderComponent?: ReactElement | null;
  ListEmptyComponent?: ReactElement | null;
  padded?: boolean;
};

function ItemSeparator() {
  const { spacing } = useTheme();
  return <View style={{ height: spacing.sm }} />;
}

export function RecipeList({
  recipes,
  onPressRecipe,
  ListHeaderComponent,
  ListEmptyComponent,
  padded = true,
}: Props) {
  const { spacing } = useTheme();

  const renderItem = useCallback<ListRenderItem<Recipe>>(
    ({ item }) => <RecipeCard recipe={item} onPress={() => onPressRecipe(item)} />,
    [onPressRecipe],
  );

  return (
    <FlatList
      data={recipes}
      keyboardShouldPersistTaps="handled"
      keyExtractor={recipe => recipe.id}
      renderItem={renderItem}
      ItemSeparatorComponent={ItemSeparator}
      contentContainerStyle={padded ? { padding: spacing.md } : undefined}
      ListHeaderComponent={ListHeaderComponent ?? undefined}
      ListEmptyComponent={ListEmptyComponent ?? undefined}
    />
  );
}