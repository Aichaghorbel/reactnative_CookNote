import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { useTheme } from '@/theme';
import type { ShoppingItem } from '@/types';
import { formatQuantity } from '@/utils/scaleQuantity';

type Props = {
  item: ShoppingItem;
  onToggle: (itemId: string) => void;
  onRemove: (itemId: string) => void;
};

export function ShoppingRow({ item, onToggle, onRemove }: Props) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useTranslation();
  const quantity = `${formatQuantity(item.quantity)} ${item.unit}`.trim();

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.md,
          marginBottom: spacing.sm,
        },
      ]}
    >
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.checked }}
        accessibilityLabel={`${item.name}, ${quantity}`}
        onPress={() => onToggle(item.id)}
        style={[styles.main, { padding: spacing.md, gap: spacing.sm }]}
      >
        <Text style={[styles.box, { color: colors.primary }]}>
          {item.checked ? '☑' : '☐'}
        </Text>
        <View style={styles.label}>
          <Text muted={item.checked} style={item.checked && styles.done}>
            {item.name}
          </Text>
          <Text variant="caption" muted>
            {quantity}
          </Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t.delete} ${item.name}`}
        hitSlop={8}
        onPress={() => onRemove(item.id)}
        style={{ padding: spacing.md }}
      >
        <Text style={{ color: colors.danger }}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  box: { fontSize: 22 },
  label: { flex: 1 },
  done: { textDecorationLine: 'line-through' },
});
