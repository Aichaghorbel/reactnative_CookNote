import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { selectCurrentUser, useAuthStore } from '@/store/useAuthStore';
import { useDrawerStore } from '@/store/useDrawerStore';
import { useTheme } from '@/theme';

const getInitial = (name: string | undefined): string => {
  const trimmed = name?.trim();
  return trimmed && trimmed.length > 0 ? trimmed.charAt(0).toUpperCase() : '👤';
};

type Props = {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
  showProfileButton?: boolean;
};

export function Header({
  title,
  onBack,
  right,
  showProfileButton = true,
}: Props) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useTranslation();
  const currentUser = useAuthStore(useShallow(selectCurrentUser));
  const openDrawer = useDrawerStore(s => s.openDrawer);
  const canShowAvatar = !onBack && showProfileButton && currentUser !== null;

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
        },
      ]}
    >
      <View style={styles.side}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.back}
            hitSlop={8}
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButton,
              {
                backgroundColor: colors.surfaceAlt,
                borderRadius: radius.md,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text style={[styles.backIcon, { color: colors.primary }]}>‹</Text>
          </Pressable>
        ) : canShowAvatar ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.profile}
            hitSlop={8}
            onPress={openDrawer}
            style={({ pressed }) => [
              styles.avatarButton,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: colors.primary,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text style={[styles.avatarInitial, { color: colors.primary }]}>
              {getInitial(currentUser?.name)}
            </Text>
          </Pressable>
        ) : null}
      </View>
      <Text variant="subtitle" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    borderBottomWidth: 1,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  side: {
    minWidth: 64,
    flexShrink: 0,
  },
  right: {
    alignItems: 'flex-end',
  },
  backButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 28,
    fontWeight: '600',
    lineHeight: 30,
    marginTop: -2,
  },
  avatarButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 16,
    fontWeight: '800',
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
});
