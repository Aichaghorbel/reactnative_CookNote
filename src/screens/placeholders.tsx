import React from 'react';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Text } from '@/components/atoms';
import { CategoryGrid } from '@/components/organisms';
import type {
  AppTabsParamList,
  AuthStackParamList,
  DiscoverStackParamList,
  JournalStackParamList,
  MyRecipesStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { CATEGORY_LABELS } from '@/types';
import { PlaceholderScreen } from './PlaceholderScreen';

// Flux public
export function LoginScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  return (
    <PlaceholderScreen title="Connexion" safeBottom>
      <Button
        variant="secondary"
        title="Créer un compte"
        onPress={() => navigation.navigate('Register')}
      />
    </PlaceholderScreen>
  );
}

export function RegisterScreen({
  navigation,
}: NativeStackScreenProps<AuthStackParamList, 'Register'>) {
  return <PlaceholderScreen title="Inscription" onBack={() => navigation.goBack()} safeBottom />;
}

// Onglet Découvrir
export function DiscoverScreen({
  navigation,
}: NativeStackScreenProps<DiscoverStackParamList, 'DiscoverList'>) {
  const rootNavigation = useNavigation();

  return (
    <PlaceholderScreen
      title="Découvrir"
      headerRight={
        <Button
          variant="ghost"
          title="Profil"
          onPress={() => rootNavigation.navigate('Profile')}
        />
      }
    >
      <CategoryGrid onPressCategory={category => navigation.navigate('Category', { category })} />
    </PlaceholderScreen>
  );
}

export function CategoryScreen({
  navigation,
  route,
}: NativeStackScreenProps<DiscoverStackParamList, 'Category'>) {
  return (
    <PlaceholderScreen
      title={`Catégorie : ${CATEGORY_LABELS[route.params.category]}`}
      onBack={() => navigation.goBack()}
    />
  );
}

// Détail recette : partagé par Découvrir et Mes recettes, donc typé pour les deux stacks
type RecipeDetailProps =
  | NativeStackScreenProps<DiscoverStackParamList, 'RecipeDetail'>
  | NativeStackScreenProps<MyRecipesStackParamList, 'RecipeDetail'>;

export function RecipeDetailScreen({ navigation, route }: RecipeDetailProps) {
  return (
    <PlaceholderScreen title="Détail recette" onBack={() => navigation.goBack()}>
      <Text muted>Identifiant : {route.params.recipeId}</Text>
    </PlaceholderScreen>
  );
}

// Onglet Mes recettes
export function MyRecipesScreen(
  _: NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipesList'>,
) {
  return <PlaceholderScreen title="Mes recettes" />;
}

export function RecipeFormScreen({
  navigation,
  route,
}: NativeStackScreenProps<MyRecipesStackParamList, 'RecipeForm'>) {
  const title = route.params?.recipeId ? 'Modifier la recette' : 'Nouvelle recette';
  return <PlaceholderScreen title={title} onBack={() => navigation.goBack()} />;
}

// Onglet Courses
export function ShoppingScreen(_: BottomTabScreenProps<AppTabsParamList, 'Shopping'>) {
  return <PlaceholderScreen title="Courses" />;
}

// Onglet Carnet
export function JournalScreen(_: NativeStackScreenProps<JournalStackParamList, 'JournalList'>) {
  return <PlaceholderScreen title="Carnet" />;
}

export function JournalNewEntryScreen({
  navigation,
}: NativeStackScreenProps<JournalStackParamList, 'JournalNewEntry'>) {
  return <PlaceholderScreen title="Nouvelle entrée" onBack={() => navigation.goBack()} />;
}

export function JournalEntryDetailScreen({
  navigation,
  route,
}: NativeStackScreenProps<JournalStackParamList, 'JournalEntryDetail'>) {
  return (
    <PlaceholderScreen title="Entrée" onBack={() => navigation.goBack()}>
      <Text muted>Entrée : {route.params.entryId}</Text>
    </PlaceholderScreen>
  );
}

// Écrans racine
export function ScanScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Scan'>) {
  return (
    <PlaceholderScreen
      title="Scanner un QR code"
      onBack={() => navigation.goBack()}
      safeBottom
    />
  );
}