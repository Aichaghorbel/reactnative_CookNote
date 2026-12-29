import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { useTheme } from '@/theme';

type Props = {
  favorites: number;
  created: number;
  cooked: number;
  averageRating: number | null;
};

export function StatsPanel({ favorites, created, cooked, averageRating }: Props) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useTranslation();
  const formattedRating =
    averageRating === null
      ? '—'
      : averageRating.toFixed(1).replace('.', ',');

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.xs,
        },
      ]}
    >
      <StatItem
        icon="❤️"
        label={t.favorites}
        value={String(favorites)}
        highlight
      />
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      <StatItem icon="📝" label={t.created} value={String(created)} />
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      <StatItem icon="🍳" label={t.cooked} value={String(cooked)} />
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      <StatItem icon="⭐" label={t.averageRating} value={formattedRating} />
    </View>
  );
}

// Composant local : une seule utilisation, donc non exporté.
function StatItem({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon: string;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.item} accessibilityLabel={`${label} : ${value}`}>
      <View
        style={[
          styles.iconBadge,
          { backgroundColor: colors.surfaceAlt },
        ]}
      >
        <Text style={styles.iconText}>{icon}</Text>
      </View>
      <Text
        variant="subtitle"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ color: highlight ? colors.primary : colors.text }}
      >
        {value}
      </Text>
      <Text
        variant="caption"
        muted
        numberOfLines={1}
        adjustsFontSizeToFit
        style={styles.label}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 54,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 3,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  iconText: {
    fontSize: 15,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
});
