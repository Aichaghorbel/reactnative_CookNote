import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import { Button, Spinner, Text } from '@/components/atoms';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type { RootStackParamList } from '@/navigation/types';
import { RecipeNotFoundError, recipeRepository } from '@/repositories';
import { useAuthStore } from '@/store/useAuthStore';
import { selectUserRecipes, useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import { parseRecipeQrCode } from '@/utils/qrCode';

export function ScanScreen({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParamList, 'Scan'>) {
  const returnTo = route.params?.returnTo ?? 'detail';
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation();
  const userId = useAuthStore(s => s.sessionUserId);
  const userRecipes = useRecipesStore(selectUserRecipes(userId));

  const device = useCameraDevice('back');
  const isFocused = useIsFocused();
  const { hasPermission, requestPermission } = useCameraPermission();

  const [permissionAsked, setPermissionAsked] = useState(false);
  const [checking, setChecking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const scanLocked = useRef(false);

  useFocusEffect(
    useCallback(() => {
      scanLocked.current = false;
      setErrorMessage(null);
      return () => {
        scanLocked.current = true;
      };
    }, []),
  );

  useEffect(() => {
    let active = true;
    const ensurePermission = async () => {
      if (!hasPermission) {
        await requestPermission();
      }
      if (active) {
        setPermissionAsked(true);
      }
    };
    ensurePermission();
    return () => {
      active = false;
    };
  }, [hasPermission, requestPermission]);

  const handleResetScan = useCallback(() => {
    setErrorMessage(null);
    scanLocked.current = false;
  }, []);

  const handleDetectedValue = useCallback(
    async (rawValue: string | undefined) => {
      if (scanLocked.current) {
        return;
      }
      scanLocked.current = true;

      const recipeId = parseRecipeQrCode(rawValue);
      if (!recipeId) {
        setErrorMessage(t.invalidQrError);
        return;
      }

      setChecking(true);
      setErrorMessage(null);
      try {
        const customMatch = userRecipes.find(recipe => recipe.id === recipeId);
        if (!customMatch) {
          await recipeRepository.getById(recipeId);
        }

        if (returnTo === 'journal') {
          navigation.navigate('Tabs', {
            screen: 'Journal',
            params: {
              screen: 'JournalNewEntry',
              params: { recipeId },
              initial: false,
            },
          });
        } else {
          navigation.navigate('Tabs', {
            screen: 'Discover',
            params: {
              screen: 'RecipeDetail',
              params: { recipeId },
              initial: false,
            },
          });
        }
      } catch (error) {
        if (error instanceof RecipeNotFoundError) {
          setErrorMessage(t.recipeNotFoundError(error.recipeId));
        } else {
          setErrorMessage(
            error instanceof Error ? error.message : t.loadRecipesError,
          );
        }
      } finally {
        setChecking(false);
      }
    },
    [navigation, returnTo, t, userRecipes],
  );

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: codes => {
      const value = codes.find(code => Boolean(code.value))?.value;
      if (value) {
        handleDetectedValue(value);
      }
    },
  });

  if (!hasPermission) {
    return (
      <AppLayout
        header={
          <Header
            title={t.scanTitle}
            onBack={() => navigation.goBack()}
          />
        }
        safeBottom
      >
        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.lg,
              gap: spacing.md,
            },
          ]}
        >
          <Text style={styles.emoji}>📷</Text>
          <Text variant="subtitle" style={styles.centerText}>
            {permissionAsked
              ? t.cameraPermissionDenied
              : t.cameraPermissionRequired}
          </Text>
          <Text variant="body" muted style={styles.centerText}>
            {t.cameraPermissionHint}
          </Text>
          <Button
            title={t.openSettings}
            onPress={() => Linking.openSettings()}
            style={styles.fullWidth}
          />
          <Button
            variant="secondary"
            title={t.tryAgain}
            onPress={() => requestPermission()}
            style={styles.fullWidth}
          />
        </View>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      header={
        <Header
          title={t.scanTitle}
          onBack={() => navigation.goBack()}
        />
      }
      noPadding
      safeBottom
    >
      <View style={styles.cameraBox}>
        {device ? (
          <Camera
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={isFocused && !checking && errorMessage === null}
            codeScanner={codeScanner}
            onError={error => setErrorMessage(error.message)}
          />
        ) : (
          <View style={styles.fallbackBox}>
            <Text style={styles.fallbackText}>{t.noBackCamera}</Text>
          </View>
        )}

        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.overlay]}
        >
          <View
            style={[
              styles.scanFrame,
              { borderColor: errorMessage ? colors.danger : colors.primary },
            ]}
          />
          <Text style={styles.hintText}>{t.scanHint}</Text>
        </View>

        {checking ? (
          <View
            style={[
              styles.statusCard,
              {
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
                padding: spacing.md,
              },
            ]}
          >
            <Spinner label={t.checkingRecipe} />
          </View>
        ) : null}

        {errorMessage ? (
          <View
            style={[
              styles.statusCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.danger,
                borderWidth: 1.5,
                borderRadius: radius.lg,
                padding: spacing.md,
                gap: spacing.sm,
              },
            ]}
          >
            <Text
              variant="body"
              style={[styles.centerText, { color: colors.danger }]}
            >
              {errorMessage}
            </Text>
            <Button title={t.scanAgain} onPress={handleResetScan} />
          </View>
        ) : null}
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  infoCard: {
    borderWidth: 1,
    alignItems: 'center',
    elevation: 2,
    marginTop: 24,
  },
  emoji: {
    fontSize: 40,
  },
  centerText: {
    textAlign: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  cameraBox: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
  },
  fallbackBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  fallbackText: {
    color: '#FFFFFF',
    textAlign: 'center',
  },
  overlay: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingHorizontal: 24,
  },
  scanFrame: {
    width: 240,
    height: 240,
    borderRadius: 20,
    borderWidth: 3,
    backgroundColor: 'transparent',
  },
  hintText: {
    color: '#FFFFFF',
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  statusCard: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 28,
    elevation: 8,
  },
});
