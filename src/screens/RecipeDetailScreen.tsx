import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Badge, Button, Text } from '@/components/atoms';
import {
  RecipeQrModal,
  SegmentedControl,
  StatusView,
  type SegmentOption,
} from '@/components/molecules';
import { CATEGORY_EMOJIS, Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type {
  DiscoverStackParamList,
  JournalStackParamList,
  MyRecipesStackParamList,
} from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectIsFavorite,
  useFavoritesStore,
} from '@/store/useFavoritesStore';
import {
  selectUserRecipeById,
  useRecipesStore,
} from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { showDialog } from '@/store/useDialogStore';
import { useTheme } from '@/theme';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/types';
import { formatQuantity, scaleIngredients } from '@/utils/scaleQuantity';

const MIN_SERVINGS = 1;
const MAX_SERVINGS = 8;

type DetailTab = 'ingredients' | 'steps';

const isImageUri = (value: string): boolean =>
  value.startsWith('file://') ||
  value.startsWith('content://') ||
  value.startsWith('http://') ||
  value.startsWith('https://');

type Props =
  | NativeStackScreenProps<DiscoverStackParamList, 'RecipeDetail'>
  | NativeStackScreenProps<MyRecipesStackParamList, 'RecipeDetail'>
  | NativeStackScreenProps<JournalStackParamList, 'RecipeDetail'>;

export function RecipeDetailScreen({ navigation, route }: Props) {
  const { recipeId } = route.params;
  const rootNavigation = useNavigation();
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation();
  const userId = useAuthStore(s => s.sessionUserId);
  const addRecipe = useShoppingStore(s => s.addRecipe);

  const { detail, loadRecipe, deleteUserRecipe } = useRecipesStore(
    useShallow(s => ({
      detail: s.detail,
      loadRecipe: s.loadRecipe,
      deleteUserRecipe: s.deleteUserRecipe,
    })),
  );
  const customRecipe = useRecipesStore(selectUserRecipeById(userId, recipeId));
  const isFavorite = useFavoritesStore(selectIsFavorite(userId, recipeId));
  const { toggleFavorite, removeFavorite } = useFavoritesStore(
    useShallow(s => ({
      toggleFavorite: s.toggleFavorite,
      removeFavorite: s.removeFavorite,
    })),
  );

  const recipe =
    customRecipe ?? (detail.key === recipeId ? detail.data : null);

  const [servings, setServings] = useState<number>(2);
  const [activeTab, setActiveTab] = useState<DetailTab>('ingredients');
  const [qrVisible, setQrVisible] = useState(false);

  useEffect(() => {
    loadRecipe(recipeId, userId);
  }, [recipeId, userId, loadRecipe]);

  const recipeKey = recipe?.id;
  const baseServings = recipe?.servings;

  useEffect(() => {
    if (recipeKey !== undefined && baseServings !== undefined) {
      setServings(Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, baseServings)));
      setActiveTab('ingredients');
    }
  }, [recipeKey, baseServings]);

  const scaledIngredients = useMemo(
    () =>
      recipe
        ? scaleIngredients(recipe.ingredients, recipe.servings, servings)
        : [],
    [recipe, servings],
  );

  const tabOptions = useMemo<readonly SegmentOption<DetailTab>[]>(
    () => [
      {
        value: 'ingredients',
        label: `Ingrédients (${recipe?.ingredients.length ?? 0})`,
      },
      {
        value: 'steps',
        label: `Préparation (${recipe?.steps.length ?? 0})`,
      },
    ],
    [recipe?.ingredients.length, recipe?.steps.length],
  );

  const handleToggleFavorite = () => {
    if (!userId) {
      return;
    }
    toggleFavorite(userId, recipeId);
  };

  const handleEdit = () => {
    if (!customRecipe) {
      return;
    }
    rootNavigation.navigate('Tabs', {
      screen: 'MyRecipes',
      params: { screen: 'RecipeForm', params: { recipeId: customRecipe.id } },
    });
  };

  const handleDelete = () => {
    if (!userId || !customRecipe) {
      return;
    }
    showDialog(
      'Supprimer cette recette ?',
      `« ${customRecipe.title} » sera définitivement supprimée.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            deleteUserRecipe(userId, customRecipe.id);
            removeFavorite(userId, customRecipe.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const handleAddToShopping = () => {
    if (!userId || !recipe) {
      return;
    }
    addRecipe(userId, {
      id: recipe.id,
      title: recipe.title,
      ingredients: scaledIngredients,
    });
    showDialog(
      t.addedToShoppingTitle,
      t.addedToShoppingMsg(recipe.title, servings),
    );
  };

  if (!recipe) {
    return (
      <AppLayout
        header={
          <Header title={t.recipeDetail} onBack={() => navigation.goBack()} />
        }
      >
        {detail.key !== recipeId || detail.status === 'loading' ? (
          <StatusView kind="loading" />
        ) : (
          <StatusView
            kind="error"
            message={detail.error ?? t.loadRecipesError}
            onRetry={() => loadRecipe(recipeId, userId)}
          />
        )}
      </AppLayout>
    );
  }

  const showReset = servings !== recipe.servings;
  const totalSteps = recipe.steps.length;

  const footer = (
    <View
      style={[
        styles.footer,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingTop: spacing.sm + 2,
          paddingBottom: spacing.sm + 2,
          paddingHorizontal: spacing.md,
          gap: spacing.sm,
        },
      ]}
    >
      <View style={[styles.row, { gap: spacing.sm }]}>
        <Button
          title="Ajouter aux courses"
          onPress={handleAddToShopping}
          style={styles.grow}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.shareQrLabel}
          onPress={() => setQrVisible(true)}
          style={({ pressed }) => [
            styles.favButton,
            {
              borderColor: colors.border,
              backgroundColor: colors.background,
              borderRadius: radius.md,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text style={[styles.qrLabel, { color: colors.text }]}>QR</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isFavorite ? t.removeFromFavorites : t.addToFavorites
          }
          accessibilityState={{ selected: isFavorite }}
          onPress={handleToggleFavorite}
          style={({ pressed }) => [
            styles.favButton,
            {
              backgroundColor: isFavorite
                ? colors.surfaceAlt
                : colors.background,
              borderColor: isFavorite ? colors.primary : colors.border,
              borderRadius: radius.md,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text
            style={[
              styles.favIcon,
              { color: isFavorite ? colors.primary : colors.textMuted },
            ]}
          >
            {isFavorite ? '♥' : '♡'}
          </Text>
        </Pressable>
      </View>

      {customRecipe ? (
        <View style={[styles.row, { gap: spacing.sm }]}>
          <Button
            variant="secondary"
            title="Modifier"
            onPress={handleEdit}
            style={[styles.grow, styles.compactBtn]}
          />
          <Button
            variant="danger"
            title="Supprimer"
            onPress={handleDelete}
            style={[styles.grow, styles.compactBtn]}
          />
        </View>
      ) : null}
    </View>
  );

  return (
    <AppLayout scrollable noPadding footer={footer}>
      {/* En-tête visuel pleine largeur */}
      <View style={styles.hero}>
        {isImageUri(recipe.image) ? (
          <Image
            source={{ uri: recipe.image }}
            style={styles.heroImage}
            resizeMode="cover"
            accessibilityLabel={`Photo de ${recipe.title}`}
          />
        ) : (
          <View
            style={[styles.heroFallback, { backgroundColor: colors.surfaceAlt }]}
          >
            <View
              style={[
                styles.heroRingOuter,
                { borderColor: colors.border, backgroundColor: colors.surface },
              ]}
            >
              <View
                style={[
                  styles.heroRingInner,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text style={styles.heroEmoji}>
                  {CATEGORY_EMOJIS[recipe.category]}
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={[styles.heroTopBar, { paddingHorizontal: spacing.md }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.back}
            hitSlop={10}
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.backButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text style={[styles.backIcon, { color: colors.text }]}>‹</Text>
          </Pressable>

          <View
            style={[
              styles.heroCategoryPill,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
              },
            ]}
          >
            <Text
              variant="caption"
              style={[styles.heroCategoryText, { color: colors.primary }]}
            >
              {CATEGORY_LABELS[recipe.category]}
            </Text>
          </View>
        </View>
      </View>

      {/* Contenu principal chevauchant légèrement le bandeau */}
      <View
        style={[
          styles.body,
          { paddingHorizontal: spacing.md, gap: spacing.md },
        ]}
      >
        <View
          style={[
            styles.titleCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.lg,
              gap: spacing.md,
            },
          ]}
        >
          <View style={{ gap: spacing.xs + 2 }}>
            {customRecipe ? (
              <Badge label="Recette personnelle" tone="warning" />
            ) : null}
            <Text variant="title">{recipe.title}</Text>
          </View>

          <View
            style={[
              styles.specsBar,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                borderRadius: radius.md,
              },
            ]}
          >
            <SpecItem
              value={`${recipe.durationMin} min`}
              label="Temps"
              highlight
            />
            <View
              style={[styles.specDivider, { backgroundColor: colors.border }]}
            />
            <SpecItem
              value={DIFFICULTY_LABELS[recipe.difficulty]}
              label="Niveau"
            />
            <View
              style={[styles.specDivider, { backgroundColor: colors.border }]}
            />
            <SpecItem
              value={String(servings)}
              label={servings > 1 ? 'Portions' : 'Portion'}
            />
          </View>
        </View>

        <SegmentedControl
          options={tabOptions}
          value={activeTab}
          onChange={setActiveTab}
        />

        {activeTab === 'ingredients' ? (
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.md,
                gap: spacing.sm,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <View style={styles.grow}>
                <Text variant="subtitle">Ingrédients</Text>
                {showReset ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Revenir au nombre de personnes d'origine"
                    onPress={() =>
                      setServings(
                        Math.min(
                          MAX_SERVINGS,
                          Math.max(MIN_SERVINGS, recipe.servings),
                        ),
                      )
                    }
                  >
                    <Text
                      variant="caption"
                      style={{ color: colors.primary, fontWeight: '700' }}
                    >
                      {`Base : ${recipe.servings} pers. · Rétablir`}
                    </Text>
                  </Pressable>
                ) : (
                  <Text variant="caption" muted>
                    {`Quantités pour ${servings} personne${
                      servings > 1 ? 's' : ''
                    }`}
                  </Text>
                )}
              </View>

              <View
                style={[
                  styles.stepper,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    borderRadius: radius.lg,
                  },
                ]}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.removePersonLabel}
                  disabled={servings <= MIN_SERVINGS}
                  onPress={() =>
                    setServings(current => Math.max(MIN_SERVINGS, current - 1))
                  }
                  style={[
                    styles.stepperBtn,
                    {
                      backgroundColor: colors.surface,
                      opacity: servings <= MIN_SERVINGS ? 0.35 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.stepperIcon, { color: colors.primary }]}>
                    −
                  </Text>
                </Pressable>
                <Text variant="body" style={styles.stepperValue}>
                  {String(servings)}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.addPersonLabel}
                  disabled={servings >= MAX_SERVINGS}
                  onPress={() =>
                    setServings(current => Math.min(MAX_SERVINGS, current + 1))
                  }
                  style={[
                    styles.stepperBtn,
                    {
                      backgroundColor: colors.surface,
                      opacity: servings >= MAX_SERVINGS ? 0.35 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.stepperIcon, { color: colors.primary }]}>
                    +
                  </Text>
                </Pressable>
              </View>
            </View>

            <View>
              {scaledIngredients.map((ingredient, index) => {
                const isLast = index === scaledIngredients.length - 1;
                const quantity = `${formatQuantity(ingredient.quantity)}${
                  ingredient.unit ? ` ${ingredient.unit}` : ''
                }`;
                return (
                  <View
                    key={`${ingredient.name}-${index}`}
                    style={[
                      styles.ingredientRow,
                      { paddingVertical: spacing.sm + 4 },
                      !isLast
                        ? {
                            borderBottomWidth: StyleSheet.hairlineWidth,
                            borderBottomColor: colors.border,
                          }
                        : undefined,
                    ]}
                  >
                    <View
                      style={[styles.dot, { backgroundColor: colors.primary }]}
                    />
                    <Text variant="body" style={styles.ingredientName}>
                      {ingredient.name}
                    </Text>
                    <View
                      style={[
                        styles.qtyPill,
                        {
                          backgroundColor: colors.surfaceAlt,
                          borderRadius: radius.sm,
                        },
                      ]}
                    >
                      <Text
                        variant="caption"
                        style={[styles.qtyText, { color: colors.primary }]}
                      >
                        {quantity}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.md,
                gap: spacing.md,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Text variant="subtitle">Préparation</Text>
              <Badge
                label={`${totalSteps} étape${totalSteps > 1 ? 's' : ''}`}
                tone="neutral"
              />
            </View>

            <View>
              {recipe.steps.map((step, index) => {
                const isLast = index === totalSteps - 1;
                return (
                  <View
                    key={index}
                    style={[styles.stepRow, { gap: spacing.sm + 2 }]}
                  >
                    <View style={styles.timeline}>
                      <View
                        style={[
                          styles.stepBubble,
                          { backgroundColor: colors.primary },
                        ]}
                      >
                        <Text
                          variant="caption"
                          style={[
                            styles.stepNumberText,
                            { color: colors.onPrimary },
                          ]}
                        >
                          {String(index + 1)}
                        </Text>
                      </View>
                      {!isLast ? (
                        <View
                          style={[
                            styles.connector,
                            { backgroundColor: colors.border },
                          ]}
                        />
                      ) : null}
                    </View>

                    <View
                      style={[
                        styles.stepCard,
                        {
                          backgroundColor: colors.background,
                          borderColor: colors.border,
                          borderRadius: radius.md,
                          padding: spacing.sm + 4,
                          marginBottom: isLast ? 0 : spacing.sm + 2,
                        },
                      ]}
                    >
                      <Text
                        variant="caption"
                        style={[styles.stepLabel, { color: colors.primary }]}
                      >
                        {`ÉTAPE ${index + 1}`}
                      </Text>
                      <Text variant="body" style={styles.stepText}>
                        {step}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </View>

      <RecipeQrModal
        visible={qrVisible}
        recipe={recipe}
        onClose={() => setQrVisible(false)}
      />
    </AppLayout>
  );
}

function SpecItem({
  value,
  label,
  highlight = false,
}: {
  value: string;
  label: string;
  highlight?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.specItem} accessibilityLabel={`${label} : ${value}`}>
      <Text
        variant="subtitle"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ color: highlight ? colors.primary : colors.text }}
      >
        {value}
      </Text>
      <Text variant="caption" muted style={styles.specLabel}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hero: {
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: 230,
  },
  heroFallback: {
    width: '100%',
    height: 196,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 16,
  },
  heroRingOuter: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  heroRingInner: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: {
    fontSize: 42,
  },
  heroTopBar: {
    position: 'absolute',
    top: 14,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  backIcon: {
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '600',
    marginTop: -2,
  },
  heroCategoryPill: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  heroCategoryText: {
    fontWeight: '700',
  },
  body: {
    marginTop: -30,
    paddingBottom: 24,
  },
  titleCard: {
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  specsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingVertical: 12,
  },
  specItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 4,
  },
  specLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  specDivider: {
    width: 1,
    height: 30,
  },
  sectionCard: {
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 3,
    gap: 6,
  },
  stepperBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  stepperIcon: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 22,
  },
  stepperValue: {
    minWidth: 22,
    textAlign: 'center',
    fontWeight: '800',
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  ingredientName: {
    flex: 1,
    fontWeight: '500',
  },
  qtyPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  qtyText: {
    fontWeight: '700',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  timeline: {
    width: 28,
    alignItems: 'center',
  },
  stepBubble: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  stepNumberText: {
    fontWeight: '800',
  },
  connector: {
    flex: 1,
    width: 2,
    marginTop: 4,
  },
  stepCard: {
    flex: 1,
    borderWidth: 1,
    gap: 4,
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  stepText: {
    lineHeight: 22,
  },
  footer: {
    borderTopWidth: 1,
    elevation: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },
  compactBtn: {
    minHeight: 40,
  },
  favButton: {
    width: 48,
    height: 48,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favIcon: {
    fontSize: 22,
    lineHeight: 24,
  },
  qrLabel: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
