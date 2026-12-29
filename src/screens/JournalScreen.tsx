import React, { useCallback, useEffect, useMemo } from 'react';
import {
  FlatList,
  ListRenderItem,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { JournalEntryCard, RatingStars } from '@/components/molecules';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type { JournalStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectAverageRating,
  selectJournalEntries,
  useJournalStore,
} from '@/store/useJournalStore';
import {
  selectUserRecipes,
  useRecipesStore,
} from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import type { JournalEntry } from '@/types';

function ItemSeparator() {
  const { spacing } = useTheme();
  return <View style={{ height: spacing.sm + 2 }} />;
}

export function JournalScreen({
  navigation,
}: NativeStackScreenProps<JournalStackParamList, 'JournalList'>) {
  const { t } = useTranslation();
  const { colors, radius, spacing } = useTheme();
  const userId = useAuthStore(s => s.sessionUserId);
  const entries = useJournalStore(selectJournalEntries(userId));
  const averageRating = useJournalStore(selectAverageRating(userId));

  const { catalog, loadCatalog } = useRecipesStore(
    useShallow(s => ({
      catalog: s.catalog,
      loadCatalog: s.loadCatalog,
    })),
  );
  const userRecipes = useRecipesStore(selectUserRecipes(userId));

  useEffect(() => {
    if (catalog.status === 'idle') {
      loadCatalog();
    }
  }, [catalog.status, loadCatalog]);

  const titleById = useMemo(() => {
    const map = new Map<string, string>();
    for (const recipe of catalog.data) {
      map.set(recipe.id, recipe.title);
    }
    for (const recipe of userRecipes) {
      map.set(recipe.id, recipe.title);
    }
    return map;
  }, [catalog.data, userRecipes]);

  const openEntry = useCallback(
    (entry: JournalEntry) =>
      navigation.navigate('JournalEntryDetail', { entryId: entry.id }),
    [navigation],
  );

  const renderItem = useCallback<ListRenderItem<JournalEntry>>(
    ({ item }) => (
      <JournalEntryCard
        entry={item}
        recipeTitle={titleById.get(item.recipeId) ?? t.savedRecipeFallback}
        onPress={() => openEntry(item)}
      />
    ),
    [openEntry, t.savedRecipeFallback, titleById],
  );

  const summaryHeader =
    entries.length > 0 ? (
      <View
        style={[
          styles.summaryCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            padding: spacing.md,
            marginBottom: spacing.md,
          },
        ]}
      >
        <View style={styles.summaryLeft}>
          <Text variant="caption" muted>
            {t.cookedDishes}
          </Text>
          <Text variant="title" style={{ color: colors.primary }}>
            {String(entries.length)}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryRight}>
          <Text variant="caption" muted>
            {t.averageRating}
          </Text>
          <View style={styles.ratingRow}>
            <RatingStars rating={averageRating ?? 0} />
            <Text variant="body" style={styles.avgText}>
              {averageRating === null
                ? '—'
                : averageRating.toFixed(1).replace('.', ',')}
            </Text>
          </View>
        </View>
      </View>
    ) : null;

  return (
    <AppLayout
      header={
        <Header
          title={t.journal}
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.newEntry}
              hitSlop={8}
              onPress={() => navigation.navigate('JournalNewEntry')}
              style={({ pressed }) => [
                styles.addButton,
                {
                  backgroundColor: colors.primary,
                  borderRadius: radius.md,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={[styles.addIcon, { color: colors.onPrimary }]}>
                +
              </Text>
            </Pressable>
          }
        />
      }
    >
      <FlatList
        data={[...entries]}
        keyExtractor={entry => entry.id}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemSeparator}
        ListHeaderComponent={summaryHeader ?? undefined}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          entries.length === 0 ? styles.emptyContainer : styles.listEnd
        }
        ListEmptyComponent={
          <View
            style={[
              styles.emptyCard,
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
                styles.emptyBadge,
                { backgroundColor: colors.surfaceAlt, borderRadius: radius.lg },
              ]}
            >
              <Text style={styles.emptyEmoji}>📸</Text>
            </View>
            <View style={styles.emptyTextBlock}>
              <Text variant="subtitle" style={styles.centerText}>
                {t.journalEmptyTitle}
              </Text>
              <Text variant="body" muted style={styles.centerText}>
                {t.journalEmptySubtitle}
              </Text>
            </View>
            <Button
              title={t.addEntry}
              onPress={() => navigation.navigate('JournalNewEntry')}
              style={styles.fullWidth}
            />
          </View>
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  addButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
  },
  addIcon: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 26,
    marginTop: -1,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  summaryLeft: {
    alignItems: 'center',
    paddingRight: 16,
    gap: 2,
  },
  divider: {
    width: 1,
    height: 40,
  },
  summaryRight: {
    flex: 1,
    paddingLeft: 16,
    gap: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avgText: {
    fontWeight: '700',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  listEnd: {
    paddingBottom: 20,
  },
  emptyCard: {
    borderWidth: 1,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  emptyBadge: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyEmoji: {
    fontSize: 32,
  },
  emptyTextBlock: {
    gap: 4,
    alignItems: 'center',
  },
  centerText: {
    textAlign: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
});
