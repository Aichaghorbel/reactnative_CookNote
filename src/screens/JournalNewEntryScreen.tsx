import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BackHandler,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { Badge, Button, Input, Text } from '@/components/atoms';
import {
  PhotoPicker,
  RatingStars,
  SearchBar,
  StatusView,
} from '@/components/molecules';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type { JournalStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useJournalStore } from '@/store/useJournalStore';
import {
  selectUserRecipes,
  useRecipesStore,
} from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import type { Rating, Recipe } from '@/types';

const toDisplayDate = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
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

function SectionHeader({ number, title }: { number: string; title: string }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={[styles.sectionHeader, { gap: spacing.sm }]}>
      <View
        style={[styles.sectionBadge, { backgroundColor: colors.primary }]}
      >
        <Text
          variant="caption"
          style={[styles.sectionBadgeText, { color: colors.onPrimary }]}
        >
          {number}
        </Text>
      </View>
      <Text variant="subtitle">{title}</Text>
    </View>
  );
}

type FormErrors = { recipe?: string; rating?: string; comment?: string };

export function JournalNewEntryScreen({
  navigation,
  route,
}: NativeStackScreenProps<JournalStackParamList, 'JournalNewEntry'>) {
  const rootNavigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation();
  const userId = useAuthStore(s => s.sessionUserId);
  const addEntry = useJournalStore(s => s.addEntry);

  const { catalog, loadCatalog } = useRecipesStore(
    useShallow(s => ({
      catalog: s.catalog,
      loadCatalog: s.loadCatalog,
    })),
  );
  const userRecipes = useRecipesStore(selectUserRecipes(userId));

  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    route.params?.recipeId ?? '',
  );
  const [photoUri, setPhotoUri] = useState('');
  const [rating, setRating] = useState<Rating | null>(null);
  const [comment, setComment] = useState('');
  const [entryDate] = useState<Date>(() => new Date());
  const [errors, setErrors] = useState<FormErrors>({});

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');

  useEffect(() => {
    if (catalog.status === 'idle') {
      loadCatalog();
    }
  }, [catalog.status, loadCatalog]);

  useEffect(() => {
    if (route.params?.recipeId) {
      setSelectedRecipeId(route.params.recipeId);
      setErrors(current => ({ ...current, recipe: undefined }));
    }
  }, [route.params?.recipeId]);

  const allRecipes = useMemo<Recipe[]>(() => {
    const byId = new Map<string, Recipe>();
    for (const recipe of userRecipes) {
      byId.set(recipe.id, recipe);
    }
    for (const recipe of catalog.data) {
      if (!byId.has(recipe.id)) {
        byId.set(recipe.id, recipe);
      }
    }
    return [...byId.values()];
  }, [catalog.data, userRecipes]);

  const selectedRecipe = useMemo(
    () => allRecipes.find(recipe => recipe.id === selectedRecipeId),
    [allRecipes, selectedRecipeId],
  );

  const filteredRecipes = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (q.length === 0) {
      return allRecipes;
    }
    return allRecipes.filter(recipe =>
      recipe.title.toLowerCase().includes(q),
    );
  }, [allRecipes, pickerQuery]);

  const handleSubmit = () => {
    if (!userId) {
      return;
    }
    const nextErrors: FormErrors = {};
    if (!selectedRecipeId) {
      nextErrors.recipe = t.chooseRecipeError;
    }
    if (rating === null) {
      nextErrors.rating = t.chooseRatingError;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || rating === null) {
      return;
    }

    const entry = addEntry(userId, {
      recipeId: selectedRecipeId,
      photoUri,
      date: entryDate.toISOString(),
      rating,
      comment,
    });
    navigation.replace('JournalEntryDetail', { entryId: entry.id });
  };

  const handleBack = useCallback(() => {
    if (navigation.getState().index > 0) {
      navigation.goBack();
    } else {
      navigation.navigate('JournalList');
    }
  }, [navigation]);

  // Empêche le bouton retour Android de remonter vers un autre onglet ou le profil.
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

  const cardStyle = [
    styles.card,
    {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: radius.lg,
      padding: spacing.md,
      gap: spacing.md,
    },
  ];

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
      <Button title={t.saveEntry} onPress={handleSubmit} />
    </View>
  );

  return (
    <AppLayout
      header={
        <Header
          title={t.newEntry}
          onBack={handleBack}
        />
      }
      footer={footer}
      scrollable
    >
      <View style={cardStyle}>
        <SectionHeader number="1" title={t.recipeDone} />

        {selectedRecipe ? (
          <View
            style={[
              styles.selectedRecipeBox,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: colors.primary,
                borderRadius: radius.md,
                padding: spacing.sm + 4,
              },
            ]}
          >
            <View style={styles.selectedInfo}>
              <Text variant="body" style={styles.selectedTitle}>
                {selectedRecipe.title}
              </Text>
              <Text variant="caption" muted>
                {`${t.categories[selectedRecipe.category]} · ${selectedRecipe.durationMin} min`}
              </Text>
            </View>
            <Badge label={t.chooseFromListOrQr} tone="neutral" />
          </View>
        ) : (
          <View
            style={[
              styles.emptyRecipeBox,
              {
                backgroundColor: colors.background,
                borderColor: errors.recipe ? colors.danger : colors.border,
                borderRadius: radius.md,
                padding: spacing.md,
              },
            ]}
          >
            <Text variant="caption" muted>
              {t.noRecipeSelected}
            </Text>
          </View>
        )}

        <View style={[styles.row, { gap: spacing.sm }]}>
          <Button
            variant="secondary"
            title="Choisir"
            onPress={() => setPickerOpen(true)}
            style={styles.flex}
          />
          <Button
            variant="secondary"
            title="Scanner QR"
            onPress={() =>
              rootNavigation.navigate('Scan', { returnTo: 'journal' })
            }
            style={styles.flex}
          />
        </View>

        {errors.recipe ? (
          <Text variant="caption" style={{ color: colors.danger }}>
            {errors.recipe}
          </Text>
        ) : null}
      </View>

      <View style={cardStyle}>
        <SectionHeader number="2" title={t.dishPhoto} />
        <PhotoPicker photoUri={photoUri} onChange={setPhotoUri} />
      </View>

      <View style={cardStyle}>
        <SectionHeader number="3" title={t.ratingAndNotes} />

        <View
          style={[
            styles.dateRow,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
              borderRadius: radius.md,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm + 2,
            },
          ]}
        >
          <Text variant="caption" muted style={styles.fieldLabel}>
            {t.dateDone}
          </Text>
          <Badge label={toDisplayDate(entryDate)} tone="neutral" />
        </View>

        <View style={{ gap: spacing.xs + 2 }}>
          <View style={styles.ratingHeader}>
            <Text variant="caption" muted style={styles.fieldLabel}>
              {t.yourRating}
            </Text>
            <Badge
              label={
                rating === null
                  ? t.noRating
                  : `${rating} / 5 · ${t.ratings[rating]}`
              }
              tone={rating !== null && rating >= 4 ? 'warning' : 'neutral'}
            />
          </View>
          <RatingStars
            rating={rating ?? 0}
            size="lg"
            onChange={value => {
              setRating(toRating(value));
              setErrors(current => ({ ...current, rating: undefined }));
            }}
          />
          {errors.rating ? (
            <Text variant="caption" style={{ color: colors.danger }}>
              {errors.rating}
            </Text>
          ) : null}
        </View>

        <View style={{ gap: spacing.xs }}>
          <Text variant="caption" muted style={styles.fieldLabel}>
            {t.comment}
          </Text>
          <Input
            placeholder={t.commentPlaceholder}
            accessibilityLabel={t.comment}
            multiline
            value={comment}
            onChangeText={setComment}
            style={styles.multiline}
          />
        </View>
      </View>

      <Modal
        visible={pickerOpen}
        animationType="slide"
        onRequestClose={() => setPickerOpen(false)}
      >
        <View
          style={[
            styles.modalRoot,
            {
              backgroundColor: colors.background,
              paddingTop: Math.max(insets.top, spacing.md),
              paddingBottom: Math.max(insets.bottom, spacing.md),
            },
          ]}
        >
          <Header
            title={t.pickRecipe}
            onBack={() => setPickerOpen(false)}
          />
          <View
            style={[
              styles.modalBody,
              { padding: spacing.md, gap: spacing.md },
            ]}
          >
            <SearchBar
              value={pickerQuery}
              onChangeText={setPickerQuery}
              placeholder={t.filterRecipesPlaceholder}
            />

            {catalog.status === 'loading' && allRecipes.length === 0 ? (
              <StatusView kind="loading" />
            ) : catalog.status === 'error' && allRecipes.length === 0 ? (
              <StatusView
                kind="error"
                message={catalog.error ?? t.loadRecipesError}
                onRetry={loadCatalog}
              />
            ) : (
              <FlatList
                data={filteredRecipes}
                keyExtractor={recipe => recipe.id}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const active = item.id === selectedRecipeId;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        setSelectedRecipeId(item.id);
                        setErrors(current => ({ ...current, recipe: undefined }));
                        setPickerOpen(false);
                      }}
                      style={({ pressed }) => [
                        styles.recipeOption,
                        {
                          backgroundColor: active
                            ? colors.surfaceAlt
                            : colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                          borderRadius: radius.md,
                          padding: spacing.md,
                          marginBottom: spacing.sm,
                          opacity: pressed ? 0.85 : 1,
                        },
                      ]}
                    >
                      <View style={styles.selectedInfo}>
                        <Text variant="body" style={styles.selectedTitle}>
                          {item.title}
                        </Text>
                        <Text variant="caption" muted>
                          {`${t.categories[item.category]} · ${item.durationMin} min`}
                        </Text>
                      </View>
                      {active ? (
                        <Text style={{ color: colors.primary, fontWeight: '800' }}>
                          ✓
                        </Text>
                      ) : null}
                    </Pressable>
                  );
                }}
                ListEmptyComponent={
                  <StatusView
                    kind="empty"
                    message={t.noMatchingRecipe}
                  />
                }
              />
            )}
          </View>
        </View>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionBadgeText: {
    fontWeight: '800',
  },
  selectedRecipeBox: {
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  selectedInfo: {
    flex: 1,
    gap: 2,
  },
  selectedTitle: {
    fontWeight: '700',
  },
  emptyRecipeBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
  },
  ratingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldLabel: {
    fontWeight: '600',
  },
  multiline: {
    minHeight: 88,
    paddingTop: 12,
    paddingBottom: 12,
    textAlignVertical: 'top',
  },
  footer: {
    borderTopWidth: 1,
    elevation: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },
  modalRoot: {
    flex: 1,
  },
  modalBody: {
    flex: 1,
  },
  recipeOption: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
