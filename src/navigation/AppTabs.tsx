import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '@/i18n';
import { CategoryScreen } from '@/screens/CategoryScreen';
import { DiscoverScreen } from '@/screens/DiscoverScreen';
import { JournalEntryDetailScreen } from '@/screens/JournalEntryDetailScreen';
import { JournalNewEntryScreen } from '@/screens/JournalNewEntryScreen';
import { JournalScreen } from '@/screens/JournalScreen';
import { MyRecipesScreen } from '@/screens/MyRecipesScreen';
import { RecipeDetailScreen } from '@/screens/RecipeDetailScreen';
import { RecipeFormScreen } from '@/screens/RecipeFormScreen';
import { ShoppingScreen } from '@/screens/ShoppingScreen';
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
    <DiscoverStack.Navigator
      initialRouteName="DiscoverList"
      screenOptions={{ headerShown: false }}
    >
      <DiscoverStack.Screen name="DiscoverList" component={DiscoverScreen} />
      <DiscoverStack.Screen name="Category" component={CategoryScreen} />
      <DiscoverStack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
      />
    </DiscoverStack.Navigator>
  );
}

function MyRecipesNavigator() {
  return (
    <MyRecipesStack.Navigator
      initialRouteName="MyRecipesList"
      screenOptions={{ headerShown: false }}
    >
      <MyRecipesStack.Screen name="MyRecipesList" component={MyRecipesScreen} />
      <MyRecipesStack.Screen name="RecipeForm" component={RecipeFormScreen} />
      <MyRecipesStack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
      />
    </MyRecipesStack.Navigator>
  );
}

function JournalNavigator() {
  return (
    <JournalStack.Navigator
      initialRouteName="JournalList"
      screenOptions={{ headerShown: false }}
    >
      <JournalStack.Screen name="JournalList" component={JournalScreen} />
      <JournalStack.Screen
        name="JournalNewEntry"
        component={JournalNewEntryScreen}
      />
      <JournalStack.Screen
        name="JournalEntryDetail"
        component={JournalEntryDetailScreen}
      />
      <JournalStack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
      />
    </JournalStack.Navigator>
  );
}

/** Icône en emoji avec pastille active bien visible (sans librairie externe). */
function TabIcon({
  emoji,
  focused,
  size,
  activeBg,
}: {
  emoji: string;
  focused: boolean;
  size: number;
  activeBg: string;
}) {
  return (
    <View
      style={[
        styles.iconPill,
        focused ? { backgroundColor: activeBg } : undefined,
      ]}
    >
      <Text style={{ fontSize: size - 3, opacity: focused ? 1 : 0.72 }}>
        {emoji}
      </Text>
    </View>
  );
}

const tabIcon =
  (emoji: string, activeBg: string) =>
  ({ focused, size }: { focused: boolean; size: number }) =>
    (
      <TabIcon
        emoji={emoji}
        focused={focused}
        size={size}
        activeBg={activeBg}
      />
    );

export function AppTabs() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 66 + bottomPadding,
          paddingTop: 8,
          paddingBottom: bottomPadding,
          elevation: 14,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
      }}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverNavigator}
        options={{
          title: t.discover,
          tabBarIcon: tabIcon('🔍', colors.surfaceAlt),
        }}
      />
      <Tab.Screen
        name="MyRecipes"
        component={MyRecipesNavigator}
        options={{
          title: t.myRecipes,
          tabBarIcon: tabIcon('📖', colors.surfaceAlt),
        }}
      />
      <Tab.Screen
        name="Shopping"
        component={ShoppingScreen}
        options={{
          title: t.shopping,
          tabBarIcon: tabIcon('🛒', colors.surfaceAlt),
        }}
      />
      <Tab.Screen
        name="Journal"
        component={JournalNavigator}
        options={{
          title: t.journal,
          tabBarIcon: tabIcon('📷', colors.surfaceAlt),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    minWidth: 48,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabItem: {
    paddingVertical: 2,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
});
