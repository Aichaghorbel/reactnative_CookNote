import React, { useCallback, useEffect } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { StatusView } from '@/components/molecules';
import { Header, RecipeList } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { Recipe } from '@/types';

export function CategoryScreen({
  navigation,
  route,
}: NativeStackScreenProps<DiscoverStackParamList, 'Category'>) {
  const { category } = route.params;
  const { t } = useTranslation();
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
          message={result.error ?? t.loadRecipesError}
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
          <StatusView kind="empty" message={t.emptyCategory} />
        }
      />
    );
  };

  return (
    <AppLayout
      header={<Header title={t.categories[category]} onBack={() => navigation.goBack()} />}
    >
      {renderContent()}
    </AppLayout>
  );
}
