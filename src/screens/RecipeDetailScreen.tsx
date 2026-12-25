import React, { useEffect } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Text } from '@/components/atoms';
import { StatusView } from '@/components/molecules';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import type {
  DiscoverStackParamList,
  MyRecipesStackParamList,
} from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/types';

// Écran partagé par les piles « Découvrir » et « Mes recettes ».
type Props =
  | NativeStackScreenProps<DiscoverStackParamList, 'RecipeDetail'>
  | NativeStackScreenProps<MyRecipesStackParamList, 'RecipeDetail'>;

export function RecipeDetailScreen({ navigation, route }: Props) {
  const { recipeId } = route.params;
  const { spacing } = useTheme();
  const { detail, loadRecipe } = useRecipesStore(
    useShallow(s => ({ detail: s.detail, loadRecipe: s.loadRecipe })),
  );

  useEffect(() => {
    loadRecipe(recipeId);
  }, [recipeId, loadRecipe]);

  const renderContent = () => {
    if (detail.key !== recipeId || detail.status === 'loading') {
      return <StatusView kind="loading" />;
    }
    if (detail.status === 'error' || !detail.data) {
      return (
        <StatusView
          kind="error"
          message={detail.error ?? 'Impossible de charger la recette.'}
          onRetry={() => loadRecipe(recipeId)}
        />
      );
    }
    const recipe = detail.data;
    return (
      <View style={{ gap: spacing.sm }}>
        <Text variant="subtitle">{recipe.title}</Text>
        <Text muted>
          {CATEGORY_LABELS[recipe.category]} ·{' '}
          {DIFFICULTY_LABELS[recipe.difficulty]} · {recipe.durationMin} min ·{' '}
          {recipe.servings} pers.
        </Text>
        <Text variant="subtitle">Ingrédients</Text>
        {recipe.ingredients.map((ingredient, index) => (
          <Text key={`${ingredient.name}-${index}`}>
            • {ingredient.name} : {ingredient.quantity} {ingredient.unit}
          </Text>
        ))}
        <Text variant="subtitle">Étapes</Text>
        {recipe.steps.map((step, index) => (
          <Text key={index}>
            {index + 1}. {step}
          </Text>
        ))}
      </View>
    );
  };

  return (
    <AppLayout
      header={
        <Header title="Détail recette" onBack={() => navigation.goBack()} />
      }
      scrollable
    >
      {renderContent()}
    </AppLayout>
  );
}
