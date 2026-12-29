import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Badge, Button, Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { useTheme } from '@/theme';
import type { Category, Recipe } from '@/types';
import { buildRecipeQrValue } from '@/utils/qrCode';
import { formatQuantity } from '@/utils/scaleQuantity';

const EMOJI_BY_CATEGORY: Record<Category, string> = {
  entree: '🥗',
  plat: '🍝',
  dessert: '🍰',
  'petit-dejeuner': '🥐',
  snack: '🥪',
};

type Props = {
  visible: boolean;
  recipe: Recipe;
  onClose: () => void;
};

/** Modale affichant la fiche détaillée de la recette et son QR code de partage. */
export function RecipeQrModal({ visible, recipe, onClose }: Props) {
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation();
  const qrValue = buildRecipeQrValue(recipe.id);
  const previewIngredients = recipe.ingredients.slice(0, 4);
  const extraCount = recipe.ingredients.length - previewIngredients.length;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { padding: spacing.md }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityLabel={t.close}
          onPress={onClose}
        />
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.lg,
              gap: spacing.md,
            },
          ]}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.md }}
          >
            <View style={[styles.topRow, { gap: spacing.sm }]}>
              <View
                style={[
                  styles.emojiBox,
                  { backgroundColor: colors.surfaceAlt, borderRadius: radius.md },
                ]}
              >
                <Text style={styles.emoji}>
                  {EMOJI_BY_CATEGORY[recipe.category]}
                </Text>
              </View>
              <View style={styles.titleBlock}>
                <Text variant="subtitle" numberOfLines={2}>
                  {recipe.title}
                </Text>
                <Text variant="caption" muted>
                  {`${t.categories[recipe.category]} · ${t.difficulties[recipe.difficulty]} · ${recipe.durationMin} min · ${recipe.servings} p.`}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.qrContainer,
                {
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  padding: spacing.md,
                  gap: spacing.xs,
                },
              ]}
            >
              <QRCode
                value={qrValue}
                size={168}
                backgroundColor="#FFFFFF"
                color="#0F172A"
              />
              <Text variant="caption" style={styles.scanHint}>
                {t.shareQrHint}
              </Text>
            </View>

            <View
              style={[
                styles.summaryBox,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  padding: spacing.sm + 4,
                  gap: spacing.xs + 2,
                },
              ]}
            >
              <View style={styles.summaryHeader}>
                <Text variant="caption" style={styles.summaryTitle}>
                  {t.ingredientsPreview}
                </Text>
                <Badge
                  label={t.qrSummaryBadge(
                    recipe.ingredients.length,
                    recipe.steps.length,
                  )}
                  tone="neutral"
                />
              </View>
              {previewIngredients.map((ingredient, index) => (
                <Text
                  key={`${ingredient.name}-${index}`}
                  variant="caption"
                  muted
                  numberOfLines={1}
                >
                  {`• ${ingredient.name} (${formatQuantity(ingredient.quantity)}${
                    ingredient.unit ? ` ${ingredient.unit}` : ''
                  })`}
                </Text>
              ))}
              {extraCount > 0 ? (
                <Text
                  variant="caption"
                  style={{ color: colors.primary, fontWeight: '600' }}
                >
                  {t.extraIngredients(extraCount)}
                </Text>
              ) : null}
            </View>
          </ScrollView>

          <Button title={t.close} onPress={onClose} style={styles.fullWidth} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
  },
  card: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '88%',
    borderWidth: 1,
    elevation: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emojiBox: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 24,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  qrContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanHint: {
    color: '#475569',
    textAlign: 'center',
    marginTop: 4,
  },
  summaryBox: {
    borderWidth: 1,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 2,
  },
  summaryTitle: {
    fontWeight: '700',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
});
