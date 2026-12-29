import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Badge, Button, Text } from '@/components/atoms';
import { Header, SettingsModal, StatsPanel } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type { RootStackParamList } from '@/navigation/types';
import { selectCurrentUser, useAuthStore } from '@/store/useAuthStore';
import {
  selectFavoriteCount,
  useFavoritesStore,
} from '@/store/useFavoritesStore';
import {
  selectAverageRating,
  selectJournalCount,
  useJournalStore,
} from '@/store/useJournalStore';
import {
  selectUserRecipeCount,
  useRecipesStore,
} from '@/store/useRecipesStore';
import {
  selectShoppingProgress,
  useShoppingStore,
} from '@/store/useShoppingStore';
import { useTheme } from '@/theme';

const getInitial = (name: string | undefined): string => {
  const trimmed = name?.trim();
  return trimmed && trimmed.length > 0 ? trimmed.charAt(0).toUpperCase() : '👤';
};

const formatMemberDate = (iso: string | undefined): string | null => {
  if (!iso) {
    return null;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
};

export function ProfileScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Profile'>) {
  const { mode, colors, radius, spacing } = useTheme();
  const { t } = useTranslation();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const userId = useAuthStore(s => s.sessionUserId);
  const currentUser = useAuthStore(useShallow(selectCurrentUser));
  const logout = useAuthStore(s => s.logout);

  const favoriteCount = useFavoritesStore(selectFavoriteCount(userId));
  const createdCount = useRecipesStore(selectUserRecipeCount(userId));
  const { catalogStatus, catalogCount, loadCatalog } = useRecipesStore(
    useShallow(s => ({
      catalogStatus: s.catalog.status,
      catalogCount: s.catalog.data.length,
      loadCatalog: s.loadCatalog,
    })),
  );
  const cookedCount = useJournalStore(selectJournalCount(userId));
  const averageRating = useJournalStore(selectAverageRating(userId));
  const { checked: shoppingChecked, total: shoppingTotal } = useShoppingStore(
    useShallow(selectShoppingProgress(userId)),
  );

  useEffect(() => {
    if (catalogStatus === 'idle') {
      loadCatalog();
    }
  }, [catalogStatus, loadCatalog]);

  const memberSince = formatMemberDate(currentUser?.createdAt);

  return (
    <AppLayout
      header={
        <Header
          title={t.profile}
          onBack={() => navigation.goBack()}
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.settings}
              hitSlop={8}
              onPress={() => setSettingsOpen(true)}
              style={({ pressed }) => [
                styles.gearButton,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderRadius: radius.md,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Text style={styles.gearIcon}>⚙️</Text>
            </Pressable>
          }
        />
      }
      scrollable
      safeBottom
    >
      {/* Carte identité */}
      <View
        style={[
          styles.card,
          styles.identityCard,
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
            styles.avatarOuter,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.primary },
          ]}
        >
          <Text style={[styles.avatarText, { color: colors.primary }]}>
            {getInitial(currentUser?.name)}
          </Text>
        </View>
        <View style={styles.identityText}>
          <Text variant="title" numberOfLines={1}>
            {currentUser?.name ?? t.profile}
          </Text>
          {currentUser?.email ? (
            <Text variant="caption" muted numberOfLines={1}>
              {currentUser.email}
            </Text>
          ) : null}
          <View style={[styles.badgeRow, { gap: spacing.xs }]}>
            <Badge label={t.localAccount} tone="neutral" />
            {memberSince ? (
              <Text variant="caption" muted>
                {`${t.memberSince} ${memberSince}`}
              </Text>
            ) : null}
          </View>
        </View>
      </View>

      {/* Statistiques de l'application avec icônes */}
      <View style={{ gap: spacing.sm }}>
        <Text variant="subtitle">{t.stats}</Text>
        <StatsPanel
          favorites={favoriteCount}
          created={createdCount}
          cooked={cookedCount}
          averageRating={averageRating}
        />
        <View style={[styles.miniStatsRow, { gap: spacing.sm }]}>
          <View
            style={[
              styles.miniStatCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: spacing.md,
              },
            ]}
          >
            <View
              style={[
                styles.miniIconBadge,
                { backgroundColor: colors.surfaceAlt },
              ]}
            >
              <Text style={styles.miniIcon}>📚</Text>
            </View>
            <Text variant="subtitle" style={{ color: colors.primary }}>
              {catalogCount > 0
                ? String(catalogCount + createdCount)
                : String(createdCount)}
            </Text>
            <Text variant="caption" muted style={styles.centerText}>
              {t.availableRecipes}
            </Text>
          </View>
          <View
            style={[
              styles.miniStatCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: spacing.md,
              },
            ]}
          >
            <View
              style={[
                styles.miniIconBadge,
                { backgroundColor: colors.surfaceAlt },
              ]}
            >
              <Text style={styles.miniIcon}>🛒</Text>
            </View>
            <Text variant="subtitle">
              {shoppingTotal > 0 ? `${shoppingChecked} / ${shoppingTotal}` : '0'}
            </Text>
            <Text variant="caption" muted style={styles.centerText}>
              {t.checkedShopping}
            </Text>
          </View>
        </View>
      </View>

      {/* Raccourci Paramètres */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.settings}
        onPress={() => setSettingsOpen(true)}
        style={({ pressed }) => [
          styles.card,
          styles.settingsCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            padding: spacing.md,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.settingsIconBox,
            { backgroundColor: colors.surfaceAlt, borderRadius: radius.md },
          ]}
        >
          <Text style={styles.settingsEmoji}>⚙️</Text>
        </View>
        <View style={styles.settingInfo}>
          <Text variant="subtitle">{t.settings}</Text>
          <Text variant="caption" muted>
            {mode === 'dark' ? t.dark : t.light}
          </Text>
        </View>
        <Text style={[styles.chevron, { color: colors.primary }]}>›</Text>
      </Pressable>

      {/* Actions */}
      <View style={{ gap: spacing.sm, paddingBottom: spacing.md }}>
        <Button
          variant="secondary"
          title={t.scanQr}
          onPress={() => navigation.navigate('Scan')}
        />
        <Button variant="danger" title={t.logout} onPress={logout} />
      </View>

      {settingsOpen ? (
        <SettingsModal
          visible={settingsOpen}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}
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
    shadowRadius: 8,
  },
  gearButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearIcon: {
    fontSize: 18,
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarOuter: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '800',
  },
  identityText: {
    flex: 1,
    gap: 3,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  miniStatsRow: {
    flexDirection: 'row',
  },
  miniStatCard: {
    flex: 1,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
    elevation: 1,
  },
  miniIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  miniIcon: {
    fontSize: 16,
  },
  centerText: {
    textAlign: 'center',
  },
  settingsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsIconBox: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsEmoji: {
    fontSize: 20,
  },
  settingInfo: {
    flex: 1,
    gap: 2,
  },
  chevron: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 26,
  },
});
