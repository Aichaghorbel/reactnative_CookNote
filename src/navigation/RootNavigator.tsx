import React, { useEffect, useMemo, useState } from 'react';
import { Linking } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  Theme,
  createNavigationContainerRef,
  type LinkingOptions,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfileDrawer } from '@/components/organisms';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { ScanScreen } from '@/screens/ScanScreen';
import { useTheme } from '@/theme';
import { parseRecipeQrCode } from '@/utils/qrCode';
import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';
import type { RootStackParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const LINKING_CONFIG: LinkingOptions<RootStackParamList> = {
  prefixes: ['cooknote://', 'COOKNOTE://'],
  filter: url => parseRecipeQrCode(url) !== null,
  config: {
    screens: {
      Tabs: {
        screens: {
          Discover: {
            initialRouteName: 'DiscoverList',
            screens: {
              RecipeDetail: 'recipe/:recipeId',
            },
          },
        },
      },
    },
  },
};

type Props = {
  isAuthenticated: boolean;
};

export function RootNavigator({ isAuthenticated }: Props) {
  const { colors, mode } = useTheme();
  const [pendingRecipeId, setPendingRecipeId] = useState<string | null>(null);

  // Conserve un deep link reçu avant la connexion pour l'ouvrir juste après.
  useEffect(() => {
    if (isAuthenticated) {
      return;
    }
    const handleUrl = (url: string | null) => {
      const recipeId = parseRecipeQrCode(url ?? undefined);
      if (recipeId) {
        setPendingRecipeId(recipeId);
      }
    };
    Linking.getInitialURL()
      .then(handleUrl)
      .catch(() => undefined);
    const subscription = Linking.addEventListener('url', event =>
      handleUrl(event.url),
    );
    return () => subscription.remove();
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && pendingRecipeId && navigationRef.isReady()) {
      navigationRef.navigate('Tabs', {
        screen: 'Discover',
        params: {
          screen: 'RecipeDetail',
          params: { recipeId: pendingRecipeId },
        },
      });
      setPendingRecipeId(null);
    }
  }, [isAuthenticated, pendingRecipeId]);

  const navigationTheme = useMemo<Theme>(() => {
    const base = mode === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.danger,
      },
    };
  }, [mode, colors]);

  const navigateToProfile = () => {
    if (navigationRef.isReady()) {
      navigationRef.navigate('Profile');
    }
  };

  const navigateToScan = () => {
    if (navigationRef.isReady()) {
      navigationRef.navigate('Scan');
    }
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={navigationTheme}
      linking={isAuthenticated ? LINKING_CONFIG : undefined}
    >
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <>
            <RootStack.Screen name="Tabs" component={AppTabs} />
            <RootStack.Screen name="Profile" component={ProfileScreen} />
            <RootStack.Screen
              name="Scan"
              component={ScanScreen}
              options={{ presentation: 'modal' }}
            />
          </>
        ) : (
          <RootStack.Screen name="Auth" component={AuthStack} />
        )}
      </RootStack.Navigator>

      {isAuthenticated ? (
        <ProfileDrawer
          onNavigateProfile={navigateToProfile}
          onNavigateScan={navigateToScan}
        />
      ) : null}
    </NavigationContainer>
  );
}
