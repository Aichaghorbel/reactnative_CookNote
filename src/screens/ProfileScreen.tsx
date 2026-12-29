import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { Header, StatsPanel } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import type { RootStackParamList } from '@/navigation/types';
import { selectCurrentUser, useAuthStore } from '@/store/useAuthStore';
import {
  selectFavoriteCount,
  useFavoritesStore,
} from '@/store/useFavoritesStore';
import {
  selectUserRecipeCount,
  useRecipesStore,
} from '@/store/useRecipesStore';
import { useTheme } from '@/theme';

const getInitial = (name: string | undefined): string => {
  const trimmed = name?.trim();
  return trimmed && trimmed.length > 0 ? trimmed.charAt(0).toUpperCase() : '👤';
};

export function ProfileScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Profile'>) {
  const { mode, setMode, colors, radius, spacing } = useTheme();
  const userId = useAuthStore(s => s.sessionUserId);
  const currentUser = useAuthStore(useShallow(selectCurrentUser));
  const logout = useAuthStore(s => s.logout);
  const favoriteCount = useFavoritesStore(selectFavoriteCount(userId));
  const createdCount = useRecipesStore(selectUserRecipeCount(userId));

  return (
    <AppLayout
      header={<Header title="Profil" onBack={() => navigation.goBack()} />}
      scrollable
      safeBottom
    >
      <View
        style={[
          styles.card,
          styles.identityCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            padding: spacing.md,
            gap: spacing.md,
          },
        ]}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.primary },
          ]}
        >
          <Text style={[styles.avatarText, { color: colors.primary }]}>
            {getInitial(currentUser?.name)}
          </Text>
        </View>
        <View style={styles.identityText}>
          <Text variant="subtitle" numberOfLines={1}>
            {currentUser?.name ?? 'Utilisateur'}
          </Text>
          {currentUser?.email ? (
            <Text variant="caption" muted numberOfLines={1}>
              {currentUser.email}
            </Text>
          ) : null}
        </View>
      </View>

      <StatsPanel
        favorites={favoriteCount}
        created={createdCount}
        cooked={0}
        averageRating={null}
      />

      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            padding: spacing.md,
            gap: spacing.xs,
          },
        ]}
      >
        <View style={styles.row}>
          <View style={styles.settingInfo}>
            <Text variant="subtitle">Mode sombre</Text>
            <Text variant="caption" muted>
              Conservé après redémarrage.
            </Text>
          </View>
          <Switch
            accessibilityRole="switch"
            accessibilityLabel="Mode sombre"
            value={mode === 'dark'}
            onValueChange={isDark => setMode(isDark ? 'dark' : 'light')}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <Button
          variant="secondary"
          title="Scanner un QR code"
          onPress={() => navigation.navigate('Scan')}
        />
        <Button variant="danger" title="Se déconnecter" onPress={logout} />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '800',
  },
  identityText: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  settingInfo: {
    flex: 1,
  },
});