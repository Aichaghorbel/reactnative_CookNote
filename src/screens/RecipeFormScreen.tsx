import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Badge, Button, Chip, Input, Text } from '@/components/atoms';
import {
  FormField,
  PhotoPicker,
  SegmentedControl,
  type SegmentOption,
} from '@/components/molecules';
import { CATEGORY_EMOJIS, Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectUserRecipeById,
  useRecipesStore,
} from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import {
  CATEGORIES,
  DIFFICULTIES,
  type Category,
  type Difficulty,
  type RecipeFormValues,
} from '@/types';
import {
  hasErrors,
  validateRecipeForm,
  type RecipeFormErrors,
} from '@/utils/validators';

type IngredientDraft = {
  id: string;
  name: string;
  quantity: string;
  unit: string;
};

type StepDraft = {
  id: string;
  text: string;
};

const QUICK_UNITS = ['g', 'ml', 'boîte', 'c. à s.', 'pièce'] as const;

let draftCounter = 0;
const nextDraftId = (prefix: string): string => {
  draftCounter += 1;
  return `${prefix}-${draftCounter}`;
};

const emptyIngredient = (): IngredientDraft => ({
  id: nextDraftId('ing'),
  name: '',
  quantity: '',
  unit: '',
});

const emptyStep = (): StepDraft => ({
  id: nextDraftId('step'),
  text: '',
});

const parsePositiveNumber = (raw: string): number => {
  const normalized = raw.trim().replace(',', '.');
  if (normalized.length === 0) {
    return NaN;
  }
  return Number(normalized);
};

function SectionTitle({
  number,
  title,
  right,
}: {
  number: string;
  title: string;
  right?: React.ReactNode;
}) {
  const { colors, spacing } = useTheme();
  return (
    <View style={[styles.sectionHeader, { gap: spacing.sm }]}>
      <View style={[styles.sectionLeft, { gap: spacing.sm }]}>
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
      {right}
    </View>
  );
}

export function RecipeFormScreen({
  navigation,
  route,
}: NativeStackScreenProps<MyRecipesStackParamList, 'RecipeForm'>) {
  const recipeId = route.params?.recipeId;
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation();
  const userId = useAuthStore(s => s.sessionUserId);
  const difficultyOptions = useMemo<readonly SegmentOption<Difficulty>[]>(
    () =>
      DIFFICULTIES.map(value => ({
        value,
        label: t.difficulties[value],
      })),
    [t.difficulties],
  );
  const existing = useRecipesStore(selectUserRecipeById(userId, recipeId));
  const { addUserRecipe, updateUserRecipe } = useRecipesStore(
    useShallow(s => ({
      addUserRecipe: s.addUserRecipe,
      updateUserRecipe: s.updateUserRecipe,
    })),
  );

  const isEditing = Boolean(existing);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<Category>(
    existing?.category ?? 'plat',
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    existing?.difficulty ?? 'facile',
  );
  const [durationText, setDurationText] = useState(
    existing ? String(existing.durationMin) : '20',
  );
  const [servings, setServings] = useState<number>(existing?.servings ?? 2);
  const [image, setImage] = useState<string>(existing?.image ?? '');
  const [ingredients, setIngredients] = useState<IngredientDraft[]>(() =>
    existing && existing.ingredients.length > 0
      ? existing.ingredients.map(i => ({
          id: nextDraftId('ing'),
          name: i.name,
          quantity: String(i.quantity).replace('.', ','),
          unit: i.unit,
        }))
      : [emptyIngredient()],
  );
  const [steps, setSteps] = useState<StepDraft[]>(() =>
    existing && existing.steps.length > 0
      ? existing.steps.map(text => ({ id: nextDraftId('step'), text }))
      : [emptyStep()],
  );
  const [errors, setErrors] = useState<RecipeFormErrors>({});

  const updateIngredient = (
    id: string,
    field: 'name' | 'quantity' | 'unit',
    value: string,
  ) => {
    setIngredients(current =>
      current.map(row => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const removeIngredient = (id: string) => {
    setIngredients(current =>
      current.length > 1 ? current.filter(row => row.id !== id) : current,
    );
  };

  const updateStep = (id: string, text: string) => {
    setSteps(current =>
      current.map(row => (row.id === id ? { ...row, text } : row)),
    );
  };

  const moveStep = (index: number, direction: -1 | 1) => {
    setSteps(current => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= current.length) {
        return current;
      }
      const next = [...current];
      const currentItem = next[index];
      const targetItem = next[targetIndex];
      if (!currentItem || !targetItem) {
        return current;
      }
      next[index] = targetItem;
      next[targetIndex] = currentItem;
      return next;
    });
  };

  const removeStep = (id: string) => {
    setSteps(current =>
      current.length > 1 ? current.filter(row => row.id !== id) : current,
    );
  };

  const handleSubmit = () => {
    if (!userId) {
      return;
    }

    const values: RecipeFormValues = {
      title,
      category,
      difficulty,
      durationMin: parsePositiveNumber(durationText),
      servings,
      image,
      ingredients: ingredients.map(row => ({
        name: row.name,
        quantity: parsePositiveNumber(row.quantity),
        unit: row.unit,
      })),
      steps: steps.map(row => row.text),
    };

    const nextErrors = validateRecipeForm(values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      return;
    }

    if (existing) {
      updateUserRecipe(userId, existing.id, values);
    } else {
      addUserRecipe(userId, values);
    }
    navigation.goBack();
  };

  const validIngredientCount = ingredients.filter(
    row => row.name.trim().length > 0,
  ).length;
  const validStepCount = steps.filter(row => row.text.trim().length > 0).length;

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

  const miniAddButton = (label: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.miniAddBtn,
        {
          backgroundColor: colors.surfaceAlt,
          borderColor: colors.primary,
          borderRadius: radius.sm + 2,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Text
        variant="caption"
        style={[styles.miniAddText, { color: colors.primary }]}
      >
        {t.addShort}
      </Text>
    </Pressable>
  );

  const footer = (
    <View
      style={[
        styles.footerBar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm + 2,
          gap: spacing.sm,
        },
      ]}
    >
      <View style={styles.summaryRow}>
        <Text variant="caption" muted>
          {t.formSummary(validIngredientCount, validStepCount)}
        </Text>
        <Badge label={t.servingsShort(servings)} tone="neutral" />
      </View>
      <Button
        title={isEditing ? t.saveChangesBtn : t.createRecipeBtn}
        onPress={handleSubmit}
      />
    </View>
  );

  return (
    <AppLayout
      header={
        <Header
          title={isEditing ? t.editRecipe : t.newRecipe}
          onBack={() => navigation.goBack()}
        />
      }
      footer={footer}
      scrollable
    >
      <View style={cardStyle}>
        <SectionTitle number="1" title={t.sectionEssential} />

        <FormField
          label={t.recipeTitleLabel}
          placeholder={t.recipeTitlePlaceholder}
          value={title}
          onChangeText={setTitle}
          error={errors.title}
        />

        <PhotoPicker
          label={t.optionalPhoto}
          photoUri={image}
          onChange={setImage}
        />

        <View style={{ gap: spacing.xs + 2 }}>
          <Text
            variant="caption"
            style={[styles.label, { color: colors.textMuted }]}
          >
            {t.categoryLabel}
          </Text>
          <View style={[styles.chipWrap, { gap: spacing.sm }]}>
            {CATEGORIES.map(item => (
              <Chip
                key={item}
                label={`${CATEGORY_EMOJIS[item]} ${t.categories[item]}`}
                selected={category === item}
                onPress={() => setCategory(item)}
              />
            ))}
          </View>
        </View>
      </View>

      <View style={cardStyle}>
        <SectionTitle number="2" title={t.sectionParams} />

        <View style={{ gap: spacing.xs + 2 }}>
          <Text
            variant="caption"
            style={[styles.label, { color: colors.textMuted }]}
          >
            {t.difficultyLabel}
          </Text>
          <SegmentedControl
            options={difficultyOptions}
            value={difficulty}
            onChange={setDifficulty}
          />
        </View>

        <View style={[styles.twoCol, { gap: spacing.md }]}>
          <View style={styles.flex}>
            <FormField
              label={t.durationMinLabel}
              placeholder="20"
              keyboardType="numeric"
              value={durationText}
              onChangeText={setDurationText}
              error={errors.durationMin}
            />
          </View>
          <View style={[styles.flex, { gap: spacing.xs }]}>
            <Text
              variant="caption"
              style={[styles.label, { color: colors.textMuted }]}
            >
              {t.servingsLabel}
            </Text>
            <View
              style={[
                styles.servingsControl,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  padding: spacing.xs,
                },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retirer une personne"
                disabled={servings <= 1}
                onPress={() => setServings(c => Math.max(1, c - 1))}
                style={[
                  styles.stepBtn,
                  {
                    backgroundColor: colors.surface,
                    borderRadius: radius.sm,
                    opacity: servings <= 1 ? 0.4 : 1,
                  },
                ]}
              >
                <Text style={[styles.stepBtnText, { color: colors.primary }]}>
                  −
                </Text>
              </Pressable>
              <Text variant="body" style={styles.servingsValue}>
                {String(servings)}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ajouter une personne"
                disabled={servings >= 8}
                onPress={() => setServings(c => Math.min(8, c + 1))}
                style={[
                  styles.stepBtn,
                  {
                    backgroundColor: colors.surface,
                    borderRadius: radius.sm,
                    opacity: servings >= 8 ? 0.4 : 1,
                  },
                ]}
              >
                <Text style={[styles.stepBtnText, { color: colors.primary }]}>
                  +
                </Text>
              </Pressable>
            </View>
            {errors.servings ? (
              <Text variant="caption" style={{ color: colors.danger }}>
                {errors.servings}
              </Text>
            ) : null}
          </View>
        </View>
      </View>

      <View style={cardStyle}>
        <SectionTitle
          number="3"
          title={t.ingredientsCount(ingredients.length)}
          right={miniAddButton(t.addIngredient, () =>
            setIngredients(current => [...current, emptyIngredient()]),
          )}
        />

        <View style={{ gap: spacing.sm + 2 }}>
          {ingredients.map((row, index) => (
            <View
              key={row.id}
              style={[
                styles.ingredientBlock,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  padding: spacing.sm + 2,
                  gap: spacing.sm,
                },
              ]}
            >
              <View style={styles.itemHeader}>
                <View style={[styles.itemTitleRow, { gap: spacing.xs + 2 }]}>
                  <View
                    style={[
                      styles.smallCircle,
                      { backgroundColor: colors.surfaceAlt },
                    ]}
                  >
                    <Text
                      variant="caption"
                      style={[
                        styles.smallCircleText,
                        { color: colors.primary },
                      ]}
                    >
                      {String(index + 1)}
                    </Text>
                  </View>
                  <Text variant="caption" muted style={styles.itemLabel}>
                    {t.ingredientWord}
                  </Text>
                </View>
                {ingredients.length > 1 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Supprimer l'ingrédient ${index + 1}`}
                    hitSlop={8}
                    onPress={() => removeIngredient(row.id)}
                    style={[
                      styles.iconActionBtn,
                      { backgroundColor: colors.surface },
                    ]}
                  >
                    <Text
                      style={[
                        styles.iconActionText,
                        { color: colors.danger },
                      ]}
                    >
                      ×
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              <Input
                placeholder={t.ingredientNamePlaceholder}
                accessibilityLabel={`${t.ingredientWord} ${index + 1}`}
                value={row.name}
                onChangeText={text => updateIngredient(row.id, 'name', text)}
              />

              <View style={[styles.twoCol, { gap: spacing.sm }]}>
                <View style={styles.qtyCol}>
                  <Input
                    placeholder={t.qtyPlaceholder}
                    accessibilityLabel={`${t.qtyPlaceholder} ${index + 1}`}
                    keyboardType="decimal-pad"
                    value={row.quantity}
                    onChangeText={text =>
                      updateIngredient(row.id, 'quantity', text)
                    }
                  />
                </View>
                <View style={styles.flex}>
                  <Input
                    placeholder={t.unitPlaceholder}
                    accessibilityLabel={`${t.unitPlaceholder} ${index + 1}`}
                    value={row.unit}
                    onChangeText={text =>
                      updateIngredient(row.id, 'unit', text)
                    }
                  />
                </View>
              </View>

              <View style={[styles.unitChips, { gap: spacing.xs + 2 }]}>
                {QUICK_UNITS.map(unit => {
                  const active = row.unit.trim().toLowerCase() === unit;
                  return (
                    <Pressable
                      key={unit}
                      accessibilityRole="button"
                      accessibilityLabel={`Unité ${unit}`}
                      onPress={() => updateIngredient(row.id, 'unit', unit)}
                      style={[
                        styles.unitChip,
                        {
                          backgroundColor: active
                            ? colors.primary
                            : colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                          borderRadius: radius.sm,
                        },
                      ]}
                    >
                      <Text
                        variant="caption"
                        style={{
                          color: active ? colors.onPrimary : colors.textMuted,
                          fontWeight: '600',
                        }}
                      >
                        {unit}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </View>

        {errors.ingredients ? (
          <Text variant="caption" style={{ color: colors.danger }}>
            {errors.ingredients}
          </Text>
        ) : null}

        <Button
          variant="secondary"
          title={t.addIngredient}
          onPress={() =>
            setIngredients(current => [...current, emptyIngredient()])
          }
        />
      </View>

      <View style={cardStyle}>
        <SectionTitle
          number="4"
          title={t.stepsCount(steps.length)}
          right={miniAddButton(t.addStep, () =>
            setSteps(current => [...current, emptyStep()]),
          )}
        />

        <View>
          {steps.map((row, index) => {
            const isFirst = index === 0;
            const isLast = index === steps.length - 1;
            return (
              <View
                key={row.id}
                style={[styles.stepRow, { gap: spacing.sm + 2 }]}
              >
                <View style={styles.timelineCol}>
                  <View
                    style={[
                      styles.stepBadge,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text
                      variant="caption"
                      style={[
                        styles.stepBadgeText,
                        { color: colors.onPrimary },
                      ]}
                    >
                      {String(index + 1)}
                    </Text>
                  </View>
                  {!isLast ? (
                    <View
                      style={[
                        styles.timelineLine,
                        { backgroundColor: colors.border },
                      ]}
                    />
                  ) : null}
                </View>

                <View
                  style={[
                    styles.stepCard,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      borderRadius: radius.md,
                      padding: spacing.sm,
                      gap: spacing.xs + 2,
                      marginBottom: isLast ? 0 : spacing.sm + 2,
                    },
                  ]}
                >
                  <View style={styles.itemHeader}>
                    <Text variant="caption" muted style={styles.itemLabel}>
                      {t.stepTitle(index + 1)}
                    </Text>
                    <View style={[styles.stepActions, { gap: spacing.xs }]}>
                      {steps.length > 1 ? (
                        <>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Monter l'étape ${index + 1}`}
                            disabled={isFirst}
                            onPress={() => moveStep(index, -1)}
                            style={[
                              styles.iconActionBtn,
                              {
                                backgroundColor: colors.surface,
                                opacity: isFirst ? 0.35 : 1,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.reorderText,
                                { color: colors.text },
                              ]}
                            >
                              ↑
                            </Text>
                          </Pressable>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Descendre l'étape ${index + 1}`}
                            disabled={isLast}
                            onPress={() => moveStep(index, 1)}
                            style={[
                              styles.iconActionBtn,
                              {
                                backgroundColor: colors.surface,
                                opacity: isLast ? 0.35 : 1,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.reorderText,
                                { color: colors.text },
                              ]}
                            >
                              ↓
                            </Text>
                          </Pressable>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Supprimer l'étape ${index + 1}`}
                            onPress={() => removeStep(row.id)}
                            style={[
                              styles.iconActionBtn,
                              { backgroundColor: colors.surface },
                            ]}
                          >
                            <Text
                              style={[
                                styles.iconActionText,
                                { color: colors.danger },
                              ]}
                            >
                              ×
                            </Text>
                          </Pressable>
                        </>
                      ) : null}
                    </View>
                  </View>
                  <Input
                    placeholder={t.describeStepPlaceholder(index + 1)}
                    accessibilityLabel={t.stepTitle(index + 1)}
                    multiline
                    value={row.text}
                    onChangeText={text => updateStep(row.id, text)}
                    style={styles.multiline}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {errors.steps ? (
          <Text variant="caption" style={{ color: colors.danger }}>
            {errors.steps}
          </Text>
        ) : null}

        <Button
          variant="secondary"
          title={t.addStep}
          onPress={() => setSteps(current => [...current, emptyStep()])}
        />
      </View>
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
    justifyContent: 'space-between',
  },
  sectionLeft: {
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
  miniAddBtn: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  miniAddText: {
    fontWeight: '700',
  },
  label: {
    fontWeight: '600',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  twoCol: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  qtyCol: {
    width: 100,
  },
  flex: {
    flex: 1,
  },
  servingsControl: {
    height: 50,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 1,
  },
  stepBtnText: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 22,
  },
  servingsValue: {
    fontWeight: '800',
  },
  ingredientBlock: {
    borderWidth: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  smallCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallCircleText: {
    fontWeight: '800',
  },
  itemLabel: {
    fontWeight: '700',
  },
  unitChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  unitChip: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  iconActionBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 1,
  },
  iconActionText: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
    marginTop: -1,
  },
  reorderText: {
    fontSize: 14,
    fontWeight: '700',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  timelineCol: {
    alignItems: 'center',
    width: 26,
  },
  stepBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  stepBadgeText: {
    fontWeight: '800',
  },
  timelineLine: {
    flex: 1,
    width: 2,
    marginTop: 4,
  },
  stepCard: {
    flex: 1,
    borderWidth: 1,
  },
  stepActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  multiline: {
    minHeight: 68,
    paddingTop: 10,
    paddingBottom: 10,
    textAlignVertical: 'top',
  },
  footerBar: {
    borderTopWidth: 1,
    elevation: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
