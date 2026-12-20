import type { Ingredient } from '@/types';

const roundTo = (value: number, decimals: number): number => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

/**
 * Recalcule une quantité pour un autre nombre de personnes.
 * Ex. 200 g pour 2 personnes → 400 g pour 4 personnes.
 */
export const scaleQuantity = (
  quantity: number,
  baseServings: number,
  targetServings: number,
): number => {
  if (baseServings <= 0 || targetServings <= 0) {
    throw new RangeError('Le nombre de personnes doit être supérieur à 0.');
  }
  return roundTo((quantity * targetServings) / baseServings, 2);
};

export const scaleIngredients = (
  ingredients: readonly Ingredient[],
  baseServings: number,
  targetServings: number,
): Ingredient[] =>
  ingredients.map(ingredient => ({
    ...ingredient,
    quantity: scaleQuantity(ingredient.quantity, baseServings, targetServings),
  }));

/** Affichage lisible : 1.5 → « 1,5 », 2 → « 2 ». */
export const formatQuantity = (quantity: number): string =>
  String(roundTo(quantity, 2)).replace('.', ',');
