import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  ListRenderItem,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import {
  RecipeCard,
  SegmentedControl,
  StatusView,
  type SegmentOption,
} from '@/components/molecules';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectFavoriteIds,
  useFavoritesStore,
} from '@/store/useFavoritesStore';
import {
  selectUserRecipes,
  useRecipesStore,
} from '@/store/useRecipesStore';
import { showDialog } from '@/store/useDialogStore';
import { useTheme } from '@/theme';
import type { Recipe } from '@/types';

type TabKey = 'favorites' | 'created';

function ItemSeparator() {
  const { spacing } = useTheme();
  return <View style={{ height: spacing.sm + 2 }} />;
}

export function MyRecipesScreen({
  navigation,
}: NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipesList'>) {
  const rootNavigation = useNavigation();
  const { t } = useTranslation();
  const { colors, radius, spacing } = useTheme();
  const userId = useAuthStore(s => s.sessionUserId);
  const [segment, setSegment] = useState<TabKey>('favorites');

  const { catalog, loadCatalog, deleteUserRecipe } = useRecipesStore(
    useShallow(s => ({
      catalog: s.catalog,
      loadCatalog: s.loadCatalog,
      deleteUserRecipe: s.deleteUserRecipe,
    })),
  );
  const userRecipes = useRecipesStore(selectUserRecipes(userId));
  const favoriteIds = useFavoritesStore(selectFavoriteIds(userId));
  const removeFavorite = useFavoritesStore(s => s.removeFavorite);

  useEffect(() => {
    if (catalog.status === 'idle') {
      loadCatalog();
    }
  }, [catalog.status, loadCatalog]);

  const userRecipeIds = useMemo(
    () => new Set(userRecipes.map(recipe => recipe.id)),
    [userRecipes],
  );

  const favoriteRecipes = useMemo<Recipe[]>(() => {
    if (favoriteIds.length === 0) {
      return [];
    }
    const byId = new Map<string, Recipe>();
    for (const recipe of catalog.data) {
      byId.set(recipe.id, recipe);
    }
    for (const recipe of userRecipes) {
      byId.set(recipe.id, recipe);
    }
    return favoriteIds
      .map(id => byId.get(id))
      .filter((recipe): recipe is Recipe => recipe !== undefined);
  }, [favoriteIds, catalog.data, userRecipes]);

  const options = useMemo<readonly SegmentOption<TabKey>[]>(
    () => [
      {
        value: 'favorites',
        label: `❤️ ${t.favorites} (${favoriteRecipes.length})`,
      },
      {
        value: 'created',
        label: `👨‍🍳 ${t.createdTab} (${userRecipes.length})`,
      },
    ],
    [favoriteRecipes.length, t.createdTab, t.favorites, userRecipes.length],
  );

  const openDetail = useCallback(
    (recipe: Recipe) =>
      navigation.navigate('RecipeDetail', { recipeId: recipe.id }),
    [navigation],
  );

  const confirmDelete = useCallback(
    (recipe: Recipe) => {
      if (!userId) {
        return;
      }
      showDialog(
        t.deleteRecipeTitle,
        t.deleteRecipeMsg(recipe.title),
        [
          { text: t.cancel, style: 'cancel' },
          {
            text: t.delete,
            style: 'destructive',
            onPress: () => {
              deleteUserRecipe(userId, recipe.id);
              removeFavorite(userId, recipe.id);
            },
          },
        ],
      );
    },
    [userId, deleteUserRecipe, removeFavorite, t],
  );

  const renderFavoriteItem = useCallback<ListRenderItem<Recipe>>(
    ({ item }) => (
      <RecipeCard
        recipe={item}
        isCustom={userRecipeIds.has(item.id)}
        onPress={() => openDetail(item)}
        rightAction={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.removeFromFavorites}
            hitSlop={10}
            onPress={() => {
              if (userId) {
                removeFavorite(userId, item.id);
              }
            }}
            style={({ pressed }) => [
              styles.heartBadge,
              {
                backgroundColor: colors.surfaceAlt,
                borderRadius: radius.md,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={styles.heartIcon}>❤️</Text>
          </Pressable>
        }
      />
    ),
    [colors.surfaceAlt, openDetail, radius.md, removeFavorite, userId, userRecipeIds],
  );

  const renderCreatedItem = useCallback<ListRenderItem<Recipe>>(
    ({ item }) => (
      <RecipeCard
        recipe={item}
        isCustom
        onPress={() => openDetail(item)}
        footer={
          <>
            <Button
              variant="secondary"
              title={t.edit}
              onPress={() =>
                navigation.navigate('RecipeForm', { recipeId: item.id })
              }
              style={styles.cardActionBtn}
            />
            <Button
              variant="danger"
              title={t.delete}
              onPress={() => confirmDelete(item)}
              style={styles.cardActionBtn}
            />
          </>
        }
      />
    ),
    [confirmDelete, navigation, openDetail, t.delete, t.edit],
  );

  const renderEmptyCard = (
    emoji: string,
    title: string,
    subtitle: string,
    ctaLabel: string,
    onPress: () => void,
    variant: 'primary' | 'secondary',
  ) => (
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
        <Text style={styles.emptyEmoji}>{emoji}</Text>
      </View>
      <View style={{ gap: spacing.xs, alignItems: 'center' }}>
        <Text variant="subtitle" style={styles.centerText}>
          {title}
        </Text>
        <Text variant="body" muted style={styles.centerText}>
          {subtitle}
        </Text>
      </View>
      <Button
        variant={variant}
        title={ctaLabel}
        onPress={onPress}
        style={styles.fullWidth}
      />
    </View>
  );

  const renderFavoritesContent = () => {
    const hasUnresolvedIds =
      favoriteIds.length > favoriteRecipes.length && favoriteIds.length > 0;

    if (hasUnresolvedIds && catalog.status === 'loading') {
      return <StatusView kind="loading" message={t.loadingFavorites} />;
    }
    if (hasUnresolvedIds && catalog.status === 'error') {
      return (
        <StatusView
          kind="error"
          message={catalog.error ?? t.loadFavoritesError}
          onRetry={loadCatalog}
        />
      );
    }

    return (
      <FlatList
        data={favoriteRecipes}
        keyExtractor={recipe => recipe.id}
        renderItem={renderFavoriteItem}
        ItemSeparatorComponent={ItemSeparator}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          favoriteRecipes.length === 0 ? styles.emptyContainer : styles.listEnd
        }
        ListEmptyComponent={renderEmptyCard(
          '🤍',
          t.noFavoritesTitle,
          t.noFavoritesSubtitle,
          t.exploreRecipes,
          () =>
            rootNavigation.navigate('Tabs', {
              screen: 'Discover',
              params: { screen: 'DiscoverList' },
            }),
          'secondary',
        )}
      />
    );
  };

  const renderCreatedContent = () => (
    <FlatList
      data={[...userRecipes]}
      keyExtractor={recipe => recipe.id}
      renderItem={renderCreatedItem}
      ItemSeparatorComponent={ItemSeparator}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={
        userRecipes.length === 0 ? styles.emptyContainer : styles.listEnd
      }
      ListEmptyComponent={renderEmptyCard(
        '👨‍🍳',
        t.noCreatedTitle,
        t.noCreatedSubtitle,
        t.createFirstRecipe,
        () => navigation.navigate('RecipeForm'),
        'primary',
      )}
    />
  );

  return (
    <AppLayout
      header={
        <Header
          title={t.myRecipes}
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.newRecipe}
              hitSlop={8}
              onPress={() => navigation.navigate('RecipeForm')}
              style={({ pressed }) => [
                styles.addButton,
                {
                  backgroundColor: colors.primary,
                  borderRadius: radius.md,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={[styles.addIcon, { color: colors.onPrimary }]}>
                +
              </Text>
            </Pressable>
          }
        />
      }
    >
      <SegmentedControl
        options={options}
        value={segment}
        onChange={setSegment}
      />
      <View style={styles.flex}>
        {segment === 'favorites'
          ? renderFavoritesContent()
          : renderCreatedContent()}
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  addButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
  },
  addIcon: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 26,
    marginTop: -1,
  },
  heartBadge: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartIcon: {
    fontSize: 18,
  },
  cardActionBtn: {
    flex: 1,
    minHeight: 38,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  listEnd: {
    paddingBottom: 20,
  },
  emptyCard: {
    borderWidth: 1,
    alignItems: 'center',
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
