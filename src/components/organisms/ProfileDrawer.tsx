import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { Badge, Button, Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { selectCurrentUser, useAuthStore } from '@/store/useAuthStore';
import { useDrawerStore } from '@/store/useDrawerStore';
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
import { useTheme } from '@/theme';
import { SettingsModal } from './SettingsModal';
import { StatsPanel } from './StatsPanel';

const getInitial = (name: string | undefined): string => {
  const trimmed = name?.trim();
  return trimmed && trimmed.length > 0 ? trimmed.charAt(0).toUpperCase() : '👤';
};

type Props = {
  onNavigateProfile: () => void;
  onNavigateScan: () => void;
};

/** Panneau latéral fixe de profil ouvert depuis l'avatar présent dans les headers. */
export function ProfileDrawer({ onNavigateProfile, onNavigateScan }: Props) {
  const { colors, mode, radius, spacing } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const drawerWidth = Math.min(windowWidth * 0.84, 340);
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const { isOpen, closeDrawer } = useDrawerStore(
    useShallow(s => ({ isOpen: s.isOpen, closeDrawer: s.closeDrawer })),
  );
  const userId = useAuthStore(s => s.sessionUserId);
  const currentUser = useAuthStore(useShallow(selectCurrentUser));
  const logout = useAuthStore(s => s.logout);
  const favoriteCount = useFavoritesStore(selectFavoriteCount(userId));
  const createdCount = useRecipesStore(selectUserRecipeCount(userId));
  const cookedCount = useJournalStore(selectJournalCount(userId));
  const averageRating = useJournalStore(selectAverageRating(userId));

  const [settingsOpen, setSettingsOpen] = useState(false);
  const translateX = useRef(new Animated.Value(-drawerWidth)).current;

  useEffect(() => {
    if (isOpen) {
      translateX.setValue(-drawerWidth);
      Animated.timing(translateX, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }).start();
    }
  }, [drawerWidth, isOpen, translateX]);

  const handleClose = () => {
    Animated.timing(translateX, {
      toValue: -drawerWidth,
      duration: 180,
      useNativeDriver: true,
    }).start(() => closeDrawer());
  };

  const handleOpenProfile = () => {
    closeDrawer();
    onNavigateProfile();
  };

  const handleOpenScan = () => {
    closeDrawer();
    onNavigateScan();
  };

  const handleLogout = () => {
    closeDrawer();
    logout();
  };

  if (!isOpen && !settingsOpen) {
    return null;
  }

  return (
    <>
      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        onRequestClose={handleClose}
      >
        <View style={styles.root}>
          <Pressable
            style={[StyleSheet.absoluteFill, styles.backdrop]}
            accessibilityLabel={t.close}
            onPress={handleClose}
          />
          <Animated.View
            style={[
              styles.panel,
              {
                width: drawerWidth,
                backgroundColor: colors.surface,
                borderRightColor: colors.border,
                paddingTop: Math.max(insets.top, spacing.md) + spacing.sm,
                paddingBottom: Math.max(insets.bottom, spacing.md),
                paddingHorizontal: spacing.md,
                transform: [{ translateX }],
              },
            ]}
          >
            {/* En-tête utilisateur */}
            <View style={[styles.profileHeader, { gap: spacing.sm + 2 }]}>
              <View
                style={[
                  styles.avatar,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text style={[styles.avatarText, { color: colors.primary }]}>
                  {getInitial(currentUser?.name)}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text variant="subtitle" numberOfLines={1}>
                  {currentUser?.name ?? t.profile}
                </Text>
                {currentUser?.email ? (
                  <Text variant="caption" muted numberOfLines={1}>
                    {currentUser.email}
                  </Text>
                ) : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.settings}
                hitSlop={8}
                onPress={() => setSettingsOpen(true)}
                style={[
                  styles.gearBtn,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <Text style={styles.gearIcon}>⚙️</Text>
              </Pressable>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Statistiques rapides avec icônes */}
            <View style={{ gap: spacing.xs + 2 }}>
              <Text variant="caption" muted style={styles.sectionLabel}>
                {t.stats.toUpperCase()}
              </Text>
              <StatsPanel
                favorites={favoriteCount}
                created={createdCount}
                cooked={cookedCount}
                averageRating={averageRating}
              />
            </View>

            {/* Raccourcis fixes */}
            <View style={[styles.menu, { gap: spacing.xs + 2 }]}>
              <DrawerItem
                icon="👤"
                label={t.fullProfile}
                onPress={handleOpenProfile}
              />
              <DrawerItem
                icon="📷"
                label={t.scanQr}
                onPress={handleOpenScan}
              />
              <DrawerItem
                icon="⚙️"
                label={t.settings}
                right={
                  <Badge
                    label={mode === 'dark' ? `🌙 ${t.dark}` : `☀️ ${t.light}`}
                    tone="neutral"
                  />
                }
                onPress={() => setSettingsOpen(true)}
              />
            </View>

            {/* Pied fixe en bas */}
            <View
              style={[
                styles.footer,
                { borderTopColor: colors.border, paddingTop: spacing.md },
              ]}
            >
              <Button variant="danger" title={t.logout} onPress={handleLogout} />
            </View>
          </Animated.View>
        </View>
      </Modal>

      {settingsOpen ? (
        <SettingsModal
          visible={settingsOpen}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}
    </>
  );
}

function DrawerItem({
  icon,
  label,
  right,
  onPress,
}: {
  icon: string;
  label: string;
  right?: React.ReactNode;
  onPress: () => void;
}) {
  const { colors, radius, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuItem,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
          borderRadius: radius.md,
          paddingVertical: spacing.sm + 4,
          paddingHorizontal: spacing.md,
          opacity: pressed ? 0.78 : 1,
        },
      ]}
    >
      <Text style={styles.menuIcon}>{icon}</Text>
      <Text variant="body" style={styles.menuLabel}>
        {label}
      </Text>
      {right ?? (
        <Text style={[styles.chevron, { color: colors.primary }]}>›</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  panel: {
    height: '100%',
    borderRightWidth: 1,
    gap: 18,
    elevation: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '800',
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  gearBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearIcon: {
    fontSize: 18,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  menu: {
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    gap: 12,
  },
  menuIcon: {
    fontSize: 18,
  },
  menuLabel: {
    flex: 1,
    fontWeight: '600',
  },
  chevron: {
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 24,
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
