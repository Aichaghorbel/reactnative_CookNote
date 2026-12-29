import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { useTheme } from '@/theme';
import type { JournalEntry } from '@/types';
import { RatingStars } from './RatingStars';

const formatDate = (iso: string): string => {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
};

type Props = {
  entry: JournalEntry;
  recipeTitle: string;
  onPress: () => void;
};

export function JournalEntryCard({ entry, recipeTitle, onPress }: Props) {
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t.journalEntry} : ${recipeTitle}, ${t.ratingOfLabel(entry.rating, 5)}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.sm + 4,
          gap: spacing.sm + 2,
          opacity: pressed ? 0.88 : 1,
        },
      ]}
    >
      {entry.photoUri ? (
        <Image
          source={{ uri: entry.photoUri }}
          style={[styles.thumb, { borderRadius: radius.md }]}
          resizeMode="cover"
          accessibilityLabel={`Photo de ${recipeTitle}`}
        />
      ) : (
        <View
          style={[
            styles.thumb,
            styles.thumbFallback,
            { backgroundColor: colors.surfaceAlt, borderRadius: radius.md },
          ]}
        >
          <Text style={styles.fallbackEmoji}>🍽</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text variant="subtitle" numberOfLines={1}>
          {recipeTitle}
        </Text>
        <View style={styles.metaRow}>
          <View style={styles.ratingInline}>
            <RatingStars rating={entry.rating} />
            <Text variant="caption" style={[styles.ratingNum, { color: colors.text }]}>
              {`${entry.rating}/5`}
            </Text>
          </View>
          <Text variant="caption" muted>
            {formatDate(entry.date)}
          </Text>
        </View>
        {entry.comment ? (
          <Text variant="caption" muted numberOfLines={2}>
            {entry.comment}
          </Text>
        ) : null}
      </View>

      <Text style={[styles.chevron, { color: colors.primary }]}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  thumb: {
    width: 72,
    height: 72,
  },
  thumbFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackEmoji: {
    fontSize: 28,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  ratingInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingNum: {
    fontWeight: '700',
  },
  chevron: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 26,
  },
});
