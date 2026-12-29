import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Badge, Button, Text } from '@/components/atoms';
import { StatusView } from '@/components/molecules';
import {
  CATEGORY_EMOJIS,
  CategoryGrid,
  Header,
  RecipeFilters,
  RecipeList,
  matchesDurationRange,
  type DurationRange,
} from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useDebounce } from '@/hooks/useDebounce';
import type { DiscoverStackParamList } from '@/navigation/types';
import { selectCurrentUser, useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  type Difficulty,
  type Recipe,
} from '@/types';

const SEARCH_DELAY_MS = 400;

const getInitial = (name: string | undefined): string => {
  const trimmed = name?.trim();
  return trimmed && trimmed.length > 0 ? trimmed.charAt(0).toUpperCase() : '👤';
};

const getFirstName = (name: string | undefined): string => {
  const trimmed = name?.trim();
  if (!trimmed) {
    return 'Chef';
  }
  return trimmed.split(/\s+/)[0] ?? trimmed;
};

export function DiscoverScreen({
  navigation,
}: NativeStackScreenProps<DiscoverStackParamList, 'DiscoverList'>) {
  const rootNavigation = useNavigation();
  const { colors, radius, spacing } = useTheme();
  const currentUser = useAuthStore(useShallow(selectCurrentUser));
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [durationRange, setDurationRange] = useState<DurationRange | null>(
    null,
  );
  const debouncedQuery = useDebounce(query.trim(), SEARCH_DELAY_MS);

  const { daily, search, loadDailyRecipe, searchRecipes } = useRecipesStore(
    useShallow(s => ({
      daily: s.daily,
      search: s.search,
      loadDailyRecipe: s.loadDailyRecipe,
      searchRecipes: s.searchRecipes,
    })),
  );

  const hasFilters = difficulty !== null || durationRange !== null;
  const isSearching = query.trim().length > 0 || hasFilters;
  const shouldSearch = debouncedQuery.length > 0 || hasFilters;

  /** Efface la recherche et les filtres pour revenir à l'accueil Découvrir. */
  const resetSearch = useCallback(() => {
    setQuery('');
    setDifficulty(null);
    setDurationRange(null);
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
          matchesDurationRange(r.durationMin, durationRange),
      ),
    [search.data, difficulty, durationRange],
  );

  const openRecipe = useCallback(
    (recipe: Recipe) =>
      navigation.navigate('RecipeDetail', { recipeId: recipe.id }),
    [navigation],
  );

  const renderResults = () => {
    const isWaiting = query.trim() !== debouncedQuery;
    if (isWaiting || search.status === 'loading' || search.status === 'idle') {
      return <StatusView kind="loading" message="Recherche des recettes…" />;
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
        ListHeaderComponent={
          <View style={[styles.resultsHeader, { marginBottom: spacing.sm }]}>
            <Text variant="caption" muted style={styles.resultsCount}>
              {`${results.length} recette${results.length > 1 ? 's' : ''} trouvée${results.length > 1 ? 's' : ''}`}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Réinitialiser la recherche"
              hitSlop={8}
              onPress={resetSearch}
            >
              <Text
                variant="caption"
                style={[styles.resetLink, { color: colors.primary }]}
              >
                Tout effacer
              </Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.lg,
                gap: spacing.md,
              },
            ]}
          >
            <View
              style={[
                styles.emptyBadge,
                { backgroundColor: colors.surfaceAlt, borderRadius: radius.lg },
              ]}
            >
              <Text style={styles.emptyEmoji}>🔎</Text>
            </View>
            <View style={{ gap: spacing.xs, alignItems: 'center' }}>
              <Text variant="subtitle" style={styles.centerText}>
                Aucune recette trouvée
              </Text>
              <Text variant="body" muted style={styles.centerText}>
                Essayez un autre mot-clé ou élargissez vos filtres.
              </Text>
            </View>
            <Button
              variant="secondary"
              title="Réinitialiser les filtres"
              onPress={resetSearch}
              style={styles.fullWidth}
            />
          </View>
        }
      />
    );
  };

  const renderSpotlight = () => {
    const recipe = daily.data;
    const isLoading = daily.status === 'loading';

    return (
      <View
        style={[
          styles.spotlightCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            padding: spacing.md,
            gap: spacing.sm + 2,
          },
        ]}
      >
        <View style={styles.spotlightTop}>
          <Badge label="✨ Recette du jour" tone="neutral" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tirer une autre recette"
            disabled={isLoading}
            hitSlop={8}
            onPress={loadDailyRecipe}
            style={({ pressed }) => [
              styles.shuffleBtn,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: colors.primary,
                borderRadius: radius.md,
                opacity: isLoading ? 0.5 : pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text
              variant="caption"
              style={[styles.shuffleText, { color: colors.primary }]}
            >
              {isLoading ? '…' : '↻ Autre'}
            </Text>
          </Pressable>
        </View>

        {recipe ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Recette du jour : ${recipe.title}`}
            onPress={() => openRecipe(recipe)}
            style={({ pressed }) => [
              styles.spotlightBody,
              { gap: spacing.sm + 4, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <View
              style={[
                styles.spotlightEmojiBox,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderRadius: radius.lg,
                },
              ]}
            >
              <Text style={styles.spotlightEmoji}>
                {CATEGORY_EMOJIS[recipe.category]}
              </Text>
            </View>
            <View style={styles.spotlightInfo}>
              <Text variant="subtitle" numberOfLines={2}>
                {recipe.title}
              </Text>
              <Text variant="caption" muted numberOfLines={1}>
                {CATEGORY_LABELS[recipe.category]}
              </Text>
              <View style={[styles.spotlightMeta, { gap: spacing.sm }]}>
                <Text
                  variant="caption"
                  style={[styles.metaHighlight, { color: colors.primary }]}
                >
                  {DIFFICULTY_LABELS[recipe.difficulty]}
                </Text>
                <Text variant="caption" muted>
                  {`· ⏱ ${recipe.durationMin} min · ${recipe.servings} p.`}
                </Text>
              </View>
            </View>
            <Text style={[styles.chevron, { color: colors.primary }]}>›</Text>
          </Pressable>
        ) : null}

        {daily.status === 'error' ? (
          <StatusView
            kind="error"
            message={daily.error ?? 'Impossible de charger la recette.'}
            onRetry={loadDailyRecipe}
          />
        ) : null}

        {!recipe && daily.status !== 'error' ? (
          <StatusView kind="loading" message="Sélection en cours…" />
        ) : null}
      </View>
    );
  };

  const homeHeader = (
    <View style={{ gap: spacing.md, marginBottom: spacing.xs }}>
      <View style={styles.greetingBlock}>
        <Text variant="title">
          {`Bonjour, ${getFirstName(currentUser?.name)} 👋`}
        </Text>
        <Text variant="caption" muted>
          Qu’est-ce qu’on cuisine aujourd’hui ?
        </Text>
      </View>

      {renderSpotlight()}

      <View style={styles.sectionHeader}>
        <Text variant="subtitle">Catégories</Text>
        <Badge label={String(CATEGORIES.length)} tone="neutral" />
      </View>
    </View>
  );

  return (
    <AppLayout
      header={
        <Header
          title="Découvrir"
          onBack={isSearching ? resetSearch : undefined}
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Profil"
              hitSlop={8}
              onPress={() => rootNavigation.navigate('Profile')}
              style={({ pressed }) => [
                styles.avatarButton,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.primary,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Text style={[styles.avatarInitial, { color: colors.primary }]}>
                {getInitial(currentUser?.name)}
              </Text>
            </Pressable>
          }
        />
      }
    >
      <RecipeFilters
        query={query}
        onQueryChange={setQuery}
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
        durationRange={durationRange}
        onDurationRangeChange={setDurationRange}
      />
      <View style={styles.content}>
        {isSearching ? (
          renderResults()
        ) : (
          <CategoryGrid
            ListHeaderComponent={homeHeader}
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
  avatarButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 16,
    fontWeight: '700',
  },
  greetingBlock: {
    gap: 2,
  },
  spotlightCard: {
    borderWidth: 1,
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  spotlightTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  shuffleBtn: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  shuffleText: {
    fontWeight: '700',
  },
  spotlightBody: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spotlightEmojiBox: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spotlightEmoji: {
    fontSize: 32,
  },
  spotlightInfo: {
    flex: 1,
    gap: 3,
  },
  spotlightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 2,
  },
  metaHighlight: {
    fontWeight: '700',
  },
  chevron: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 26,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultsCount: {
    fontWeight: '600',
  },
  resetLink: {
    fontWeight: '700',
  },
  emptyCard: {
    borderWidth: 1,
    alignItems: 'center',
    marginTop: 12,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  emptyBadge: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyEmoji: {
    fontSize: 32,
  },
  centerText: {
    textAlign: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
});
