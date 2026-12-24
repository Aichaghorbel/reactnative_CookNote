import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Category } from '@/types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type DiscoverStackParamList = {
  DiscoverList: undefined;
  Category: { category: Category };
  RecipeDetail: { recipeId: string };
};

export type MyRecipesStackParamList = {
  MyRecipesList: undefined;
  RecipeForm: { recipeId?: string } | undefined;
  RecipeDetail: { recipeId: string };
};

export type JournalStackParamList = {
  JournalList: undefined;
  JournalNewEntry: undefined;
  JournalEntryDetail: { entryId: string };
};

export type AppTabsParamList = {
  Discover: NavigatorScreenParams<DiscoverStackParamList>;
  MyRecipes: NavigatorScreenParams<MyRecipesStackParamList>;
  Shopping: undefined;
  Journal: NavigatorScreenParams<JournalStackParamList>;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Tabs: NavigatorScreenParams<AppTabsParamList>;
  Profile: undefined;
  Scan: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}