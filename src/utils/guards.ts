import {
  CATEGORIES,
  DIFFICULTIES,
  type Category,
  type Difficulty,
  type Ingredient,
  type Recipe,
} from '@/types';

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isPositiveNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

export const isCategory = (value: unknown): value is Category =>
  typeof value === 'string' &&
  (CATEGORIES as readonly string[]).includes(value);

export const isDifficulty = (value: unknown): value is Difficulty =>
  typeof value === 'string' &&
  (DIFFICULTIES as readonly string[]).includes(value);

export const isIngredient = (value: unknown): value is Ingredient =>
  isRecord(value) &&
  isNonEmptyString(value.name) &&
  isPositiveNumber(value.quantity) &&
  typeof value.unit === 'string';

/**
 * Garde de type : vérifie à l'exécution qu'une valeur inconnue (ex. le JSON
 * importé) respecte bien la forme de `Recipe`. TypeScript ne vérifie que la
 * compilation : le contenu d'un fichier JSON, lui, n'est jamais garanti.
 */
export const isRecipe = (value: unknown): value is Recipe =>
  isRecord(value) &&
  isNonEmptyString(value.id) &&
  isNonEmptyString(value.title) &&
  isCategory(value.category) &&
  isDifficulty(value.difficulty) &&
  isPositiveNumber(value.durationMin) &&
  isPositiveNumber(value.servings) &&
  typeof value.image === 'string' &&
  Array.isArray(value.ingredients) &&
  value.ingredients.every(isIngredient) &&
  Array.isArray(value.steps) &&
  value.steps.every(isNonEmptyString);
