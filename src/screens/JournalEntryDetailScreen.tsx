import React, { useCallback, useEffect, useMemo } from 'react';
import { BackHandler, Image, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Badge, Button, Text } from '@/components/atoms';
import { RatingStars, StatusView } from '@/components/molecules';
import { CATEGORY_EMOJIS, Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type { JournalStackParamList } from '@/navigation/types';
import { deletePersistedPhoto } from '@/services/photoStorage';
import { useAuthStore } from '@/store/useAuthStore';
import { showDialog } from '@/store/useDialogStore';
import {
  selectJournalEntryById,
  useJournalStore,
} from '@/store/useJournalStore';
import {
  selectUserRecipes,
  useRecipesStore,
} from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import type { Rating } from '@/types';

const formatDateLong = (iso: string): string => {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
};

const toRating = (value: number): Rating => {
  if (value <= 1) {
    return 1;
  }
  if (value === 2) {
    return 2;
  }
  if (value === 3) {
    return 3;
  }
  if (value === 4) {
    return 4;
  }
  return 5;
};

export function JournalEntryDetailScreen({
  navigation,
  route,
}: NativeStackScreenProps<JournalStackParamList, 'JournalEntryDetail'>) {
  const { entryId } = route.params;
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation();
  const userId = useAuthStore(s => s.sessionUserId);
  const entry = useJournalStore(selectJournalEntryById(userId, entryId));
  const { removeEntry, updateEntryRating } = useJournalStore(
    useShallow(s => ({
      removeEntry: s.removeEntry,
      updateEntryRating: s.updateEntryRating,
    })),
  );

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

  const linkedRecipe = useMemo(() => {
    if (!entry) {
      return undefined;
    }
    return (
      userRecipes.find(r => r.id === entry.recipeId) ??
      catalog.data.find(r => r.id === entry.recipeId)
    );
  }, [entry, catalog.data, userRecipes]);

  const handleBackToJournal = useCallback(() => {
    if (navigation.getState().index > 0) {
      navigation.goBack();
    } else {
      navigation.navigate('JournalList');
    }
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          if (navigation.getState().index === 0) {
            navigation.navigate('JournalList');
            return true;
          }
          return false;
        },
      );
      return () => subscription.remove();
    }, [navigation]),
  );

  if (!entry) {
    return (
      <AppLayout
        header={
          <Header title={t.journalEntry} onBack={handleBackToJournal} />
        }
      >
        <StatusView kind="empty" message={t.entryNotFound} />
      </AppLayout>
    );
  }

  const handleOpenRecipe = () => {
    navigation.navigate('RecipeDetail', { recipeId: entry.recipeId });
  };

  const handleDelete = () => {
    if (!userId) {
      return;
    }
    showDialog(t.deleteEntryTitle, t.deleteEntryMsg, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.delete,
        style: 'destructive',
        onPress: () => {
          const uri = entry.photoUri;
          removeEntry(userId, entry.id);
          if (uri) {
            deletePersistedPhoto(uri).catch(() => undefined);
          }
          handleBackToJournal();
        },
      },
    ]);
  };

  const footer = (
    <View
      style={[
        styles.footer,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm + 2,
        },
      ]}
    >
      <Button
        variant="danger"
        title={t.deleteEntry}
        onPress={handleDelete}
        style={styles.deleteBtn}
      />
    </View>
  );

  return (
    <AppLayout scrollable noPadding footer={footer}>
      <View style={styles.hero}>
        {entry.photoUri ? (
          <>
            <Image
              source={{ uri: entry.photoUri }}
              style={styles.heroImage}
              resizeMode="cover"
              accessibilityLabel={t.dishPhoto}
            />
            <View pointerEvents="none" style={styles.heroScrim} />
          </>
        ) : (
          <View
            style={[styles.heroFallback, { backgroundColor: colors.surfaceAlt }]}
          >
            <View
              style={[
                styles.fallbackRing,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={styles.fallbackEmoji}>
                {linkedRecipe ? CATEGORY_EMOJIS[linkedRecipe.category] : '🍽'}
              </Text>
            </View>
          </View>
        )}

        <View style={[styles.heroTopBar, { paddingHorizontal: spacing.md }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.back}
            hitSlop={10}
            onPress={handleBackToJournal}
            style={({ pressed }) => [
              styles.backButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text style={[styles.backIcon, { color: colors.text }]}>‹</Text>
          </Pressable>

          <View
            style={[
              styles.datePill,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
              },
            ]}
          >
            <Text variant="caption" style={{ color: colors.primary, fontWeight: '700' }}>
              {`📅 ${formatDateLong(entry.date)}`}
            </Text>
          </View>
        </View>
      </View>

      <View
        style={[
          styles.body,
          { paddingHorizontal: spacing.md, gap: spacing.md },
        ]}
      >
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg + 2,
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.md + 2,
              paddingBottom: spacing.md + 4,
              gap: spacing.sm + 4,
            },
          ]}
        >
          <View style={styles.titleBlock}>
            {linkedRecipe ? (
              <Badge
                label={`${CATEGORY_EMOJIS[linkedRecipe.category]} ${t.categories[linkedRecipe.category]}`}
                tone="neutral"
              />
            ) : null}
            <Text style={[styles.recipeTitle, { color: colors.text }]}>
              {linkedRecipe?.title ?? t.savedRecipeFallback}
            </Text>
          </View>

          <View
            style={[
              styles.ratingDivider,
              { borderTopColor: colors.border, paddingTop: spacing.sm + 2 },
            ]}
          >
            <RatingStars
              rating={entry.rating}
              size="lg"
              centered
              onChange={value => {
                if (!userId) {
                  return;
                }
                updateEntryRating(userId, entry.id, toRating(value));
              }}
            />
            <Text
              variant="caption"
              style={[
                styles.ratingCaption,
                { color: entry.rating >= 4 ? '#D97706' : colors.textMuted },
              ]}
            >
              {`${entry.rating} / 5 · ${t.ratings[entry.rating]}`}
            </Text>
          </View>

          {linkedRecipe ? (
            <Button title={t.seeRecipe} onPress={handleOpenRecipe} />
          ) : null}
        </View>

        <View
          style={[
            styles.card,
            styles.commentCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderLeftColor: colors.primary,
              borderRadius: radius.lg,
              padding: spacing.md + 2,
              gap: spacing.sm,
            },
          ]}
        >
          <View style={styles.commentHeader}>
            <Text style={styles.commentEmoji}>📝</Text>
            <Text variant="subtitle">{t.comment}</Text>
          </View>
          <Text
            variant="body"
            muted={entry.comment.length === 0}
            style={styles.commentBody}
          >
            {entry.comment.length > 0 ? entry.comment : t.noComment}
          </Text>
        </View>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  hero: {
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: 215,
  },
  heroScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 60,
    backgroundColor: 'rgba(15, 23, 42, 0.22)',
  },
  heroFallback: {
    width: '100%',
    height: 175,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 16,
  },
  fallbackRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  fallbackEmoji: {
    fontSize: 44,
  },
  heroTopBar: {
    position: 'absolute',
    top: 14,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
  },
  backIcon: {
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '600',
    marginTop: -2,
  },
  datePill: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  body: {
    marginTop: -24,
    paddingBottom: 20,
  },
  card: {
    borderWidth: 1,
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  titleBlock: {
    gap: 6,
  },
  recipeTitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  ratingDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    gap: 4,
  },
  ratingCaption: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  commentCard: {
    borderLeftWidth: 4,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commentEmoji: {
    fontSize: 16,
  },
  commentBody: {
    lineHeight: 22,
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    elevation: 8,
  },
  deleteBtn: {
    minHeight: 44,
  },
});
