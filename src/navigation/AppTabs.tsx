import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  CategoryScreen,
  DiscoverScreen,
  JournalEntryDetailScreen,
  JournalNewEntryScreen,
  JournalScreen,
  MyRecipesScreen,
  RecipeDetailScreen,
  RecipeFormScreen,
  ShoppingScreen,
} from '@/screens/placeholders';
import { useTheme } from '@/theme';
import type {
  AppTabsParamList,
  DiscoverStackParamList,
  JournalStackParamList,
  MyRecipesStackParamList,
} from './types';

const DiscoverStack = createNativeStackNavigator<DiscoverStackParamList>();
const MyRecipesStack = createNativeStackNavigator<MyRecipesStackParamList>();
const JournalStack = createNativeStackNavigator<JournalStackParamList>();
const Tab = createBottomTabNavigator<AppTabsParamList>();

function DiscoverNavigator() {
  return (
    <DiscoverStack.Navigator screenOptions={{ headerShown: false }}>
      <DiscoverStack.Screen name="DiscoverList" component={DiscoverScreen} />
      <DiscoverStack.Screen name="Category" component={CategoryScreen} />
      <DiscoverStack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </DiscoverStack.Navigator>
  );
}

function MyRecipesNavigator() {
  return (
    <MyRecipesStack.Navigator screenOptions={{ headerShown: false }}>
      <MyRecipesStack.Screen name="MyRecipesList" component={MyRecipesScreen} />
      <MyRecipesStack.Screen name="RecipeForm" component={RecipeFormScreen} />
      <MyRecipesStack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </MyRecipesStack.Navigator>
  );
}

function JournalNavigator() {
  return (
    <JournalStack.Navigator screenOptions={{ headerShown: false }}>
      <JournalStack.Screen name="JournalList" component={JournalScreen} />
      <JournalStack.Screen name="JournalNewEntry" component={JournalNewEntryScreen} />
      <JournalStack.Screen name="JournalEntryDetail" component={JournalEntryDetailScreen} />
    </JournalStack.Navigator>
  );
}

export function AppTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tab.Screen name="Discover" component={DiscoverNavigator} options={{ title: 'Découvrir' }} />
      <Tab.Screen name="MyRecipes" component={MyRecipesNavigator} options={{ title: 'Mes recettes' }} />
      <Tab.Screen name="Shopping" component={ShoppingScreen} options={{ title: 'Courses' }} />
      <Tab.Screen name="Journal" component={JournalNavigator} options={{ title: 'Carnet' }} />
    </Tab.Navigator>
  );
}