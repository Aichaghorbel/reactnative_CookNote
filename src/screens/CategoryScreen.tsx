import React, { useCallback, useEffect } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { StatusView } from '@/components/molecules';
import { Header, RecipeList } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import { CATEGORY_LABELS, type Recipe } from '@/types';

export function CategoryScreen({
  navigation,
  route,
}: NativeStackScreenProps<DiscoverStackParamList, 'Category'>) {
  const { category } = route.params;
  const { result, loadCategory } = useRecipesStore(
    useShallow(s => ({ result: s.category, loadCategory: s.loadCategory })),
  );

  useEffect(() => {
    loadCategory(category);
  }, [category, loadCategory]);

  const openRecipe = useCallback(
    (recipe: Recipe) => navigation.navigate('RecipeDetail', { recipeId: recipe.id }),
    [navigation],
  );

  const renderContent = () => {
    // `key` évite d'afficher un instant les recettes de la catégorie précédente.
    if (result.key !== category || result.status === 'loading') {
      return <StatusView kind="loading" />;
    }
    if (result.status === 'error') {
      return (
        <StatusView
          kind="error"
          message={result.error ?? 'Impossible de charger les recettes.'}
          onRetry={() => loadCategory(category)}
        />
      );
    }
    return (
      <RecipeList
        recipes={result.data}
        onPressRecipe={openRecipe}
        padded={false}
        ListEmptyComponent={
          <StatusView kind="empty" message="Aucune recette dans cette catégorie." />
        }
      />
    );
  };

  return (
    <AppLayout
      header={<Header title={CATEGORY_LABELS[category]} onBack={() => navigation.goBack()} />}
    >
      {renderContent()}
    </AppLayout>
  );
}
