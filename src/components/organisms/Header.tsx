import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTheme } from '@/theme';

type Props = {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
};

export function Header({ title, onBack, right }: Props) {
  const { colors, spacing, radius } = useTheme();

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
            accessibilityLabel="Retour"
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
  title: {
    flex: 1,
    textAlign: 'center',
  },
});