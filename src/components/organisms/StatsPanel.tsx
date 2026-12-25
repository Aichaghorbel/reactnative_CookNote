import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTheme } from '@/theme';

type Props = {
  favorites: number;
  created: number;
  cooked: number;
  averageRating: number | null;
};

export function StatsPanel({ favorites, created, cooked, averageRating }: Props) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.md,
        },
      ]}
    >
      <StatItem label="Favoris" value={String(favorites)} />
      <StatItem label="Créées" value={String(created)} />
      <StatItem label="Réalisées" value={String(cooked)} />
      <StatItem
        label="Note moy."
        value={averageRating === null ? '—' : averageRating.toFixed(1).replace('.', ',')}
      />
    </View>
  );
}

// Composant local : une seule utilisation, donc non exporté.
function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.item} accessibilityLabel={`${label} : ${value}`}>
      <Text variant="subtitle">{value}</Text>
      <Text variant="caption" muted>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  item: {
    flex: 1,
    alignItems: 'center',
  },
});