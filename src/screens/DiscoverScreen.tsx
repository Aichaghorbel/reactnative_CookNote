import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { RecipeCard, StatusView } from '@/components/molecules';
import {
  CategoryGrid,
  Header,
  RecipeFilters,
  RecipeList,
} from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useDebounce } from '@/hooks/useDebounce';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import type { Difficulty, Recipe } from '@/types';

const SEARCH_DELAY_MS = 400;

export function DiscoverScreen({
  navigation,
}: NativeStackScreenProps<DiscoverStackParamList, 'DiscoverList'>) {
  const rootNavigation = useNavigation();
  const { spacing } = useTheme();
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [maxDuration, setMaxDuration] = useState<number | null>(null);
  const debouncedQuery = useDebounce(query.trim(), SEARCH_DELAY_MS);

  const { daily, search, loadDailyRecipe, searchRecipes } = useRecipesStore(
    useShallow(s => ({
      daily: s.daily,
      search: s.search,
      loadDailyRecipe: s.loadDailyRecipe,
      searchRecipes: s.searchRecipes,
    })),
  );

  const hasFilters = difficulty !== null || maxDuration !== null;
  const isSearching = query.trim().length > 0 || hasFilters;
  const shouldSearch = debouncedQuery.length > 0 || hasFilters;

  /** Efface la recherche et les filtres pour revenir à l'accueil Découvrir. */
  const resetSearch = useCallback(() => {
    setQuery('');
    setDifficulty(null);
    setMaxDuration(null);
  }, []);

  // Le bouton retour d'Android quitte d'abord la recherche, pas l'application.
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          if (!isSearching) {
            return false;
          }
          resetSearch();
          return true;
        },
      );
      return () => subscription.remove();
    }, [isSearching, resetSearch]),
  );

  useEffect(() => {
    if (useRecipesStore.getState().daily.data === null) {
      loadDailyRecipe();
    }
  }, [loadDailyRecipe]);

  useEffect(() => {
    if (shouldSearch) {
      searchRecipes(debouncedQuery);
    }
  }, [shouldSearch, debouncedQuery, searchRecipes]);

  const results = useMemo(
    () =>
      search.data.filter(
        r =>
          (difficulty === null || r.difficulty === difficulty) &&
          (maxDuration === null || r.durationMin <= maxDuration),
      ),
    [search.data, difficulty, maxDuration],
  );

  const openRecipe = useCallback(
    (recipe: Recipe) =>
      navigation.navigate('RecipeDetail', { recipeId: recipe.id }),
    [navigation],
  );

  const renderResults = () => {
    const isWaiting = query.trim() !== debouncedQuery;
    if (isWaiting || search.status === 'loading' || search.status === 'idle') {
      return <StatusView kind="loading" message="Recherche…" />;
    }
    if (search.status === 'error') {
      return (
        <StatusView
          kind="error"
          message={search.error ?? 'La recherche a échoué.'}
          onRetry={() => searchRecipes(debouncedQuery)}
        />
      );
    }
    return (
      <RecipeList
        recipes={results}
        onPressRecipe={openRecipe}
        padded={false}
        ListEmptyComponent={
          <StatusView kind="empty" message="Aucune recette trouvée." />
        }
      />
    );
  };

  const dailyRecipe = (
    <View style={{ gap: spacing.sm }}>
      <Text variant="subtitle">Recette du jour</Text>
      {daily.data ? (
        <RecipeCard
          recipe={daily.data}
          onPress={() => daily.data && openRecipe(daily.data)}
        />
      ) : null}
      {daily.status === 'error' ? (
        <StatusView
          kind="error"
          message={daily.error ?? 'Impossible de charger la recette.'}
          onRetry={loadDailyRecipe}
        />
      ) : null}
      {!daily.data && daily.status !== 'error' ? (
        <StatusView kind="loading" />
      ) : null}
      {daily.data ? (
        <Button
          variant="secondary"
          title="Une autre recette"
          onPress={loadDailyRecipe}
          loading={daily.status === 'loading'}
        />
      ) : null}
      <Text variant="subtitle">Catégories</Text>
    </View>
  );

  return (
    <AppLayout
      header={
        <Header
          title="Découvrir"
          onBack={isSearching ? resetSearch : undefined}
          right={
            <Button
              variant="ghost"
              title="Profil"
              onPress={() => rootNavigation.navigate('Profile')}
            />
          }
        />
      }
    >
      <RecipeFilters
        query={query}
        onQueryChange={setQuery}
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
        maxDuration={maxDuration}
        onMaxDurationChange={setMaxDuration}
      />
      <View style={styles.content}>
        {isSearching ? (
          renderResults()
        ) : (
          <CategoryGrid
            ListHeaderComponent={dailyRecipe}
            onPressCategory={category =>
              navigation.navigate('Category', { category })
            }
          />
        )}
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
