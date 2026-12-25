import React, { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from '@/components/atoms';
import { useTheme } from '@/theme';

type Props = {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
};

export function Header({ title, onBack, right }: Props) {
  const { colors, spacing } = useTheme();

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
        {onBack ? <Button variant="ghost" title="‹ Retour" onPress={onBack} /> : null}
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
    borderBottomWidth: 1,
  },
  side: {
    minWidth: 96,
    flexShrink: 0,
  },
  right: {
    alignItems: 'flex-end',
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
});